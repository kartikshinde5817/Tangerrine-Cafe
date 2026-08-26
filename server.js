'use strict';

/* ==================================================================
   Tangerrine — ordering server
   No npm packages. Run with:  node server.js
   ================================================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const { CATEGORIES, buildMenu, DEFAULT_SETTINGS } = require('./seed');

const PORT = process.env.PORT || 3000;
/* DATA_DIR points at a mounted disk when this runs on a host; on the cafe
   laptop it is simply the folder this file sits in. */
const DATA_FILE = process.env.DATA_FILE ||
  path.join(process.env.DATA_DIR || __dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

const DEFAULT_PASSWORDS = { admin: 'admin123', client: 'admin1234' };
const PASSWORDS = {
  admin: process.env.ADMIN_PASSWORD || DEFAULT_PASSWORDS.admin,
  client: process.env.CLIENT_PASSWORD || DEFAULT_PASSWORDS.client
};

/* Every one of these is set by the host itself, so their presence means this
   copy is reachable from the open internet rather than the cafe's Wi-Fi. */
const HOSTED = !!(process.env.RENDER || process.env.RAILWAY_ENVIRONMENT ||
                  process.env.FLY_APP_NAME || process.env.PUBLIC_HOST);

/* On the cafe Wi-Fi the printed defaults are a convenience. On a public
   address they are an unlocked owner screen, so stop before that happens. */
if (HOSTED) {
  const weak = Object.keys(DEFAULT_PASSWORDS).filter(r => PASSWORDS[r] === DEFAULT_PASSWORDS[r]);
  if (weak.length) {
    const which = { admin: 'ADMIN_PASSWORD   (owner screen)', client: 'CLIENT_PASSWORD  (counter screen)' };
    console.error(`
  \x1b[31m✖  Tangerrine will not start on a public address with its
     default password${weak.length > 1 ? 's' : ''}.\x1b[0m Anyone who found the link could open
     your owner screen and change your prices.

     Set ${weak.length > 1 ? 'these' : 'this'} on your host, then deploy again:

${weak.map(r => '       ' + which[r]).join('\n')}

     Render:  your service → Environment → Add Environment Variable
     Railway: your service → Variables → New Variable

     Make them long. You only ever type them once per device.
`);
    process.exit(1);
  }
}

/* ------------------------------ storage ------------------------------ */

let db;

function freshDb() {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    categories: CATEGORIES.map((c, i) => ({ ...c, sort: i, hidden: false })),
    menu: buildMenu(),
    orders: [],
    sessions: {},
    counters: { day: '', seq: 0 }
  };
}

/* The board used to have four stages; it now has three. Fold the two retired
   statuses into the nearest surviving one so no old order is left stranded
   with no column to sit in. */
const LEGACY_STATUS = { ready: 'preparing', served: 'completed' };

function migrateStatuses() {
  let n = 0;
  for (const o of db.orders) {
    if (LEGACY_STATUS[o.status]) { o.status = LEGACY_STATUS[o.status]; n++; }
  }
  if (n) { saveDb(true); console.log(`  Moved ${n} older order(s) onto the three-stage board`); }
}

/* Orders are kept for a fixed number of months and then cleared out, so the
   file does not grow forever and old customer names do not sit around after
   they are any use. Returns how many went. */
function retentionCutoff() {
  const months = Number(db.settings.retentionMonths);
  if (!Number.isFinite(months) || months <= 0) return 0;   // 0 means keep everything
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function purgeOldOrders() {
  const cutoff = retentionCutoff();
  if (!cutoff) return 0;
  const before = db.orders.length;
  db.orders = db.orders.filter(o => o.placedAt >= cutoff);
  const gone = before - db.orders.length;
  if (gone) saveDb(true);
  return gone;
}

function loadDb() {
  try { fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); } catch (_) {}
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    db = { ...freshDb(), ...parsed };
    db.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
    migrateStatuses();
    const gone = purgeOldOrders();
    console.log(`  Loaded ${db.menu.length} menu items and ${db.orders.length} orders from data.json`);
    if (gone) console.log(`  Cleared ${gone} order(s) older than ${db.settings.retentionMonths} months`);
  } catch (err) {
    db = freshDb();
    saveDb(true);
    console.log(`  Created a new data.json with ${db.menu.length} menu items`);
  }
}

let saveTimer = null;
function saveDb(immediate) {
  if (immediate) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
    return;
  }
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
    catch (e) { console.error('Could not write data.json:', e.message); }
  }, 250);
}

/* ------------------------------ helpers ------------------------------ */

const uid = (n = 8) => crypto.randomBytes(n).toString('hex');
const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function nextOrderNumber() {
  const key = todayKey();
  if (db.counters.day !== key) { db.counters.day = key; db.counters.seq = 0; }
  db.counters.seq += 1;
  return db.counters.seq;
}

function round2(n) { return Math.round(n * 100) / 100; }

/* ------------------------------ auth ------------------------------ */

const tokens = new Map(); // token -> { role, issued }

function issueToken(role) {
  const t = uid(16);
  tokens.set(t, { role, issued: Date.now() });
  return t;
}

function roleOf(req) {
  const t = req.headers['x-auth'] || parseQuery(req.url).token;
  if (!t) return null;
  const rec = tokens.get(t);
  if (!rec) return null;
  if (Date.now() - rec.issued > 1000 * 60 * 60 * 14) { tokens.delete(t); return null; }
  return rec.role;
}

const isStaff = r => r === 'admin' || r === 'client';

/* ------------------------------ sessions ------------------------------ */

function sessionMs() { return (db.settings.sessionMinutes || 30) * 60 * 1000; }

function createSession(table) {
  const id = uid(9);
  const now = Date.now();
  db.sessions[id] = {
    id, table: table || null,
    startedAt: now,
    expiresAt: now + sessionMs(),
    orderIds: []
  };
  saveDb();
  return db.sessions[id];
}

function sessionState(id) {
  const s = db.sessions[id];
  if (!s) return { valid: false, reason: 'missing' };
  const left = s.expiresAt - Date.now();
  if (left <= 0) return { valid: false, reason: 'expired', session: s };
  return { valid: true, msLeft: left, session: s };
}

function purgeSessions() {
  const cutoff = Date.now() - 1000 * 60 * 60 * 6;
  for (const [id, s] of Object.entries(db.sessions)) {
    if (s.expiresAt < cutoff) delete db.sessions[id];
  }
}
setInterval(purgeSessions, 1000 * 60 * 15);

// a cafe laptop can stay on for weeks, so sweep once a day rather than only at boot
setInterval(() => {
  const gone = purgeOldOrders();
  if (gone) console.log(`  Cleared ${gone} order(s) past the ${db.settings.retentionMonths}-month mark`);
}, 1000 * 60 * 60 * 24);

/* ------------------------------ live stream ------------------------------ */

const streams = new Set();

function broadcast(event, payload) {
  const chunk = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of streams) {
    try { res.write(chunk); } catch (_) { streams.delete(res); }
  }
}

setInterval(() => {
  for (const res of streams) { try { res.write(': ping\n\n'); } catch (_) { streams.delete(res); } }
}, 25000);

/* ------------------------------ pricing ------------------------------ */

function priceOrder(rawItems) {
  const menuById = Object.fromEntries(db.menu.map(m => [m.id, m]));
  const items = [];

  for (const raw of rawItems || []) {
    const m = menuById[raw.itemId];
    if (!m || !m.available) continue;
    const qty = Math.max(1, Math.min(30, parseInt(raw.qty, 10) || 1));

    // Options: validate each picked choice against the real menu definition
    const options = [];
    for (const group of m.options || []) {
      const picked = (raw.options || []).find(o => o.group === group.name);
      const choice = picked && (group.choices || []).find(c => c.label === picked.label);
      if (choice) options.push({ group: group.name, label: choice.label, price: choice.price || 0 });
      else if (group.required && group.choices && group.choices.length) {
        const d = group.choices[0];
        options.push({ group: group.name, label: d.label, price: d.price || 0 });
      }
    }

    const addons = [];
    for (const a of raw.addons || []) {
      const def = (m.addons || []).find(x => x.label === a.label);
      if (def) addons.push({ label: def.label, price: def.price || 0 });
    }

    const unit = m.price
      + options.reduce((s, o) => s + o.price, 0)
      + addons.reduce((s, a) => s + a.price, 0);

    items.push({
      itemId: m.id,
      name: m.name,
      veg: m.veg,
      qty,
      basePrice: m.price,
      options, addons,
      unitPrice: round2(unit),
      lineTotal: round2(unit * qty),
      note: String(raw.note || '').slice(0, 140)
    });
  }

  const subtotal = round2(items.reduce((s, i) => s + i.lineTotal, 0));
  const service = round2(subtotal * (db.settings.serviceChargePercent || 0) / 100);
  const tax = round2((subtotal + service) * (db.settings.taxPercent || 0) / 100);
  const total = round2(subtotal + service + tax);
  return { items, subtotal, service, tax, total };
}

/* ---------------------- picking a day or a month ---------------------- */

/* Both take what the date pickers send — "2026-08-26" and "2026-08" — and
   return [start, end) in local time. A bad or missing value falls back to
   today / this month rather than returning nothing. */
function dayWindow(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
  d.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setDate(end.getDate() + 1);
  return [d.getTime(), end.getTime()];
}

function monthWindow(month) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(month || ''));
  const now = new Date();
  const d = m ? new Date(+m[1], +m[2] - 1, 1) : new Date(now.getFullYear(), now.getMonth(), 1);
  d.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setMonth(end.getMonth() + 1);
  return [d.getTime(), end.getTime()];
}

/* The line the counter reads at a glance: how many, how much, how much of it
   is still owed. Cancelled orders count for nothing. */
function summarise(list) {
  const live = list.filter(o => o.status !== 'cancelled');
  const settled = live.filter(o => o.paid);
  const modes = {};
  for (const o of settled) {
    const key = o.paymentMode || 'Other';
    modes[key] = round2((modes[key] || 0) + o.total);
  }
  const revenue = round2(live.reduce((s, o) => s + o.total, 0));
  return {
    count: live.length,
    cancelled: list.length - live.length,
    revenue,
    units: live.reduce((s, o) => s + o.items.reduce((n, i) => n + i.qty, 0), 0),
    avg: live.length ? round2(revenue / live.length) : 0,
    settled: round2(settled.reduce((s, o) => s + o.total, 0)),
    due: round2(live.filter(o => !o.paid).reduce((s, o) => s + o.total, 0)),
    dueCount: live.filter(o => !o.paid).length,
    modes
  };
}

/* ------------------------------ stats ------------------------------ */

function statsFor(days) {
  const now = new Date();
  const from = new Date(now); from.setHours(0, 0, 0, 0);
  if (days > 1) from.setDate(from.getDate() - (days - 1));
  const fromMs = days === 0 ? 0 : from.getTime();

  const scope = db.orders.filter(o => o.placedAt >= fromMs && o.status !== 'cancelled');
  const revenue = round2(scope.reduce((s, o) => s + o.total, 0));
  const count = scope.length;

  const tally = {};
  let units = 0;
  for (const o of scope) for (const it of o.items) {
    tally[it.name] = tally[it.name] || { name: it.name, qty: 0, revenue: 0 };
    tally[it.name].qty += it.qty;
    tally[it.name].revenue = round2(tally[it.name].revenue + it.lineTotal);
    units += it.qty;
  }
  const top = Object.values(tally).sort((a, b) => b.qty - a.qty).slice(0, 8);

  // revenue by hour, today only
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, revenue: 0, orders: 0 }));
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  for (const o of db.orders) {
    if (o.placedAt >= startToday.getTime() && o.status !== 'cancelled') {
      const h = new Date(o.placedAt).getHours();
      hours[h].revenue = round2(hours[h].revenue + o.total);
      hours[h].orders += 1;
    }
  }

  // daily series
  const series = [];
  for (let i = (days > 1 ? days - 1 : 6); i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const e = d.getTime() + 86400000;
    const day = db.orders.filter(o => o.placedAt >= d.getTime() && o.placedAt < e && o.status !== 'cancelled');
    series.push({
      date: todayKey(d),
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      revenue: round2(day.reduce((s, o) => s + o.total, 0)),
      orders: day.length
    });
  }

  const byTable = {};
  for (const o of scope) {
    const t = o.table || '—';
    byTable[t] = byTable[t] || { table: t, orders: 0, revenue: 0 };
    byTable[t].orders += 1;
    byTable[t].revenue = round2(byTable[t].revenue + o.total);
  }

  return {
    revenue, count, units,
    avg: count ? round2(revenue / count) : 0,
    top, hours, series,
    tables: Object.values(byTable).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    unpaid: db.orders.filter(o => !o.paid && o.status !== 'cancelled').length,
    live: Object.values(db.sessions).filter(s => s.expiresAt > Date.now()).length
  };
}

/* ------------------------------ http plumbing ------------------------------ */

function parseQuery(url) {
  const q = {};
  const i = url.indexOf('?');
  if (i < 0) return q;
  for (const part of url.slice(i + 1).split('&')) {
    if (!part) continue;
    const [k, v] = part.split('=');
    q[decodeURIComponent(k)] = decodeURIComponent((v || '').replace(/\+/g, ' '));
  }
  return q;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => {
      data += c;
      if (data.length > 1e6) { reject(new Error('Body too large')); req.destroy(); }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  if (rel === '/client') rel = '/client.html';
  if (rel === '/admin') rel = '/admin.html';
  const file = path.join(PUBLIC_DIR, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }

  fs.readFile(file, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1 style="font-family:system-ui;padding:40px">Page not found</h1>');
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=3600'
    });
    res.end(buf);
  });
}

/* ------------------------------ routes ------------------------------ */

async function api(req, res, pathname, query) {
  const method = req.method;
  const role = roleOf(req);

  const requireStaff = () => { if (!isStaff(role)) { send(res, 401, { error: 'Sign in to view this' }); return false; } return true; };
  const requireAdmin = () => { if (role !== 'admin') { send(res, 401, { error: 'Admin access only' }); return false; } return true; };

  /* ---- public: menu + settings ---- */
  if (pathname === '/api/bootstrap' && method === 'GET') {
    const st = query.session ? sessionState(query.session) : { valid: false, reason: 'missing' };
    return send(res, 200, {
      settings: db.settings,
      categories: db.categories.filter(c => !c.hidden).sort((a, b) => a.sort - b.sort),
      menu: db.menu.filter(m => m.available !== false).sort((a, b) => a.sort - b.sort),
      session: st.valid
        ? { id: st.session.id, table: st.session.table, msLeft: st.msLeft, expiresAt: st.session.expiresAt }
        : null,
      sessionReason: st.valid ? null : st.reason
    });
  }

  if (pathname === '/api/session' && method === 'POST') {
    const body = await readBody(req);
    const s = createSession(body.table ? String(body.table).slice(0, 12) : null);
    broadcast('session', { id: s.id, table: s.table });
    return send(res, 200, { id: s.id, table: s.table, expiresAt: s.expiresAt, msLeft: s.expiresAt - Date.now() });
  }

  if (pathname === '/api/session/check' && method === 'GET') {
    const st = sessionState(query.id);
    return send(res, 200, { valid: st.valid, reason: st.reason || null, msLeft: st.msLeft || 0, table: st.session ? st.session.table : null });
  }

  if (pathname === '/api/quote' && method === 'POST') {
    const body = await readBody(req);
    return send(res, 200, priceOrder(body.items));
  }

  /* ---- place an order ---- */
  if (pathname === '/api/orders' && method === 'POST') {
    const body = await readBody(req);
    const st = sessionState(body.sessionId);
    if (!st.valid) return send(res, 410, { error: 'session', reason: st.reason });
    if (!db.settings.acceptingOrders) return send(res, 503, { error: 'closed', message: db.settings.closedMessage });

    const table = String(body.table || st.session.table || '').trim().slice(0, 12);
    if (!table) return send(res, 400, { error: 'Add your table number so we know where to bring it' });

    const priced = priceOrder(body.items);
    if (!priced.items.length) return send(res, 400, { error: 'Your cart is empty' });

    const order = {
      id: uid(6),
      num: nextOrderNumber(),
      day: todayKey(),
      table,
      sessionId: st.session.id,
      customerName: String(body.customerName || '').slice(0, 40),
      phone: String(body.phone || '').slice(0, 20),
      note: String(body.note || '').slice(0, 300),
      items: priced.items,
      subtotal: priced.subtotal,
      service: priced.service,
      tax: priced.tax,
      taxPercent: db.settings.taxPercent,
      servicePercent: db.settings.serviceChargePercent,
      total: priced.total,
      status: 'new',
      paid: false,
      paymentMode: '',
      placedAt: Date.now(),
      updatedAt: Date.now()
    };

    db.orders.unshift(order);
    st.session.table = table;
    st.session.orderIds.push(order.id);
    saveDb();
    broadcast('order:new', order);
    return send(res, 201, order);
  }

  /* ---- a guest checking on their own orders ---- */
  if (pathname === '/api/my-orders' && method === 'GET') {
    const st = sessionState(query.session);
    if (!st.session) return send(res, 200, { orders: [] });
    const mine = db.orders.filter(o => o.sessionId === st.session.id);
    return send(res, 200, { orders: mine, valid: st.valid, msLeft: st.msLeft || 0 });
  }

  /* ---- sign in ---- */
  if (pathname === '/api/auth' && method === 'POST') {
    const body = await readBody(req);
    const wanted = body.role === 'admin' ? 'admin' : 'client';
    if (String(body.password || '') !== PASSWORDS[wanted]) {
      return send(res, 401, { error: 'That password does not match. Try again.' });
    }
    return send(res, 200, { token: issueToken(wanted), role: wanted });
  }

  if (pathname === '/api/auth/check' && method === 'GET') {
    return send(res, 200, { role: role || null });
  }

  /* ---- staff: orders ---- */
  if (pathname === '/api/orders' && method === 'GET') {
    if (!requireStaff()) return;
    const scope = query.scope || 'today';
    let list = db.orders;
    if (scope === 'today') {
      const t = new Date(); t.setHours(0, 0, 0, 0);
      list = list.filter(o => o.placedAt >= t.getTime());
    } else if (scope === 'active') {
      list = list.filter(o => ['new', 'preparing'].includes(o.status) || (o.status === 'completed' && !o.paid));
    } else if (scope === 'day') {
      const [from, to] = dayWindow(query.date);
      list = list.filter(o => o.placedAt >= from && o.placedAt < to);
    } else if (scope === 'month') {
      const [from, to] = monthWindow(query.month);
      list = list.filter(o => o.placedAt >= from && o.placedAt < to);
    } else if (scope === 'range' && query.from) {
      const from = new Date(query.from).getTime();
      const to = query.to ? new Date(query.to).getTime() + 86400000 : Date.now();
      list = list.filter(o => o.placedAt >= from && o.placedAt < to);
    }
    if (query.table) list = list.filter(o => String(o.table) === String(query.table));
    if (query.q) {
      const q = query.q.toLowerCase();
      list = list.filter(o =>
        String(o.num).includes(q) ||
        String(o.table).toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        o.items.some(i => i.name.toLowerCase().includes(q)));
    }
    const shown = list.slice(0, 600);
    return send(res, 200, {
      orders: shown,
      // totals cover everything that matched, not just the page we send back
      summary: summarise(list),
      truncated: list.length > shown.length,
      oldest: db.orders.length ? todayKey(new Date(Math.min(...db.orders.map(o => o.placedAt)))) : null,
      retentionMonths: db.settings.retentionMonths
    });
  }

  const orderMatch = pathname.match(/^\/api\/orders\/([a-f0-9]+)$/);
  if (orderMatch && (method === 'PATCH' || method === 'PUT')) {
    if (!requireStaff()) return;
    const order = db.orders.find(o => o.id === orderMatch[1]);
    if (!order) return send(res, 404, { error: 'Order not found' });
    const body = await readBody(req);
    // legacy names still accepted, but folded onto the three-stage board
    const allowed = ['new', 'preparing', 'completed', 'cancelled'];
    if (body.status) {
      const wanted = LEGACY_STATUS[body.status] || body.status;
      if (allowed.includes(wanted)) order.status = wanted;
    }
    if (typeof body.paid === 'boolean') order.paid = body.paid;
    if (typeof body.paymentMode === 'string') order.paymentMode = body.paymentMode.slice(0, 20);
    if (typeof body.kitchenNote === 'string') order.kitchenNote = body.kitchenNote.slice(0, 200);
    order.updatedAt = Date.now();
    saveDb();
    broadcast('order:update', order);
    return send(res, 200, order);
  }

  if (orderMatch && method === 'DELETE') {
    if (!requireAdmin()) return;
    const i = db.orders.findIndex(o => o.id === orderMatch[1]);
    if (i < 0) return send(res, 404, { error: 'Order not found' });
    const [gone] = db.orders.splice(i, 1);
    saveDb();
    broadcast('order:delete', { id: gone.id });
    return send(res, 200, { ok: true });
  }

  /* ---- staff: stats ---- */
  if (pathname === '/api/stats' && method === 'GET') {
    if (!requireStaff()) return;
    const days = query.range === 'all' ? 0 : query.range === '7d' ? 7 : query.range === '30d' ? 30 : 1;
    return send(res, 200, statsFor(days));
  }

  /* ---- staff: live stream ---- */
  if (pathname === '/api/events' && method === 'GET') {
    if (!isStaff(role)) { res.writeHead(401); return res.end(); }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write('retry: 3000\n\n');
    res.write(`event: hello\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    streams.add(res);
    req.on('close', () => streams.delete(res));
    return;
  }

  /* ---- admin: full menu (including hidden items) ---- */
  if (pathname === '/api/admin/data' && method === 'GET') {
    if (!requireAdmin()) return;
    return send(res, 200, {
      settings: db.settings,
      categories: db.categories.sort((a, b) => a.sort - b.sort),
      menu: db.menu.sort((a, b) => a.sort - b.sort)
    });
  }

  if (pathname === '/api/admin/item' && method === 'POST') {
    if (!requireAdmin()) return;
    const b = await readBody(req);
    const item = {
      id: 'i' + uid(4),
      category: b.category || db.categories[0].id,
      name: String(b.name || 'New item').slice(0, 60),
      desc: String(b.desc || '').slice(0, 200),
      price: Math.max(0, Number(b.price) || 0),
      veg: !!b.veg,
      art: b.art || 'plate',
      image: String(b.image || '').slice(0, 400),
      options: Array.isArray(b.options) ? b.options : [],
      addons: Array.isArray(b.addons) ? b.addons : [],
      available: b.available !== false,
      sort: db.menu.length
    };
    db.menu.push(item);
    saveDb();
    broadcast('menu', { changed: true });
    return send(res, 201, item);
  }

  const itemMatch = pathname.match(/^\/api\/admin\/item\/([A-Za-z0-9]+)$/);
  if (itemMatch && (method === 'PUT' || method === 'PATCH')) {
    if (!requireAdmin()) return;
    const item = db.menu.find(m => m.id === itemMatch[1]);
    if (!item) return send(res, 404, { error: 'Item not found' });
    const b = await readBody(req);
    if (b.name !== undefined) item.name = String(b.name).slice(0, 60);
    if (b.desc !== undefined) item.desc = String(b.desc).slice(0, 200);
    if (b.price !== undefined) item.price = Math.max(0, Number(b.price) || 0);
    if (b.category !== undefined) item.category = b.category;
    if (b.veg !== undefined) item.veg = !!b.veg;
    if (b.art !== undefined) item.art = b.art;
    if (b.image !== undefined) item.image = String(b.image).slice(0, 400);
    if (b.available !== undefined) item.available = !!b.available;
    if (Array.isArray(b.options)) item.options = b.options;
    if (Array.isArray(b.addons)) item.addons = b.addons;
    if (b.sort !== undefined) item.sort = Number(b.sort) || 0;
    saveDb();
    broadcast('menu', { changed: true });
    return send(res, 200, item);
  }

  if (itemMatch && method === 'DELETE') {
    if (!requireAdmin()) return;
    const i = db.menu.findIndex(m => m.id === itemMatch[1]);
    if (i < 0) return send(res, 404, { error: 'Item not found' });
    db.menu.splice(i, 1);
    saveDb();
    broadcast('menu', { changed: true });
    return send(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/categories' && method === 'PUT') {
    if (!requireAdmin()) return;
    const b = await readBody(req);
    if (Array.isArray(b.categories)) {
      db.categories = b.categories.map((c, i) => ({
        id: c.id || 'c' + uid(3),
        name: String(c.name || 'Section').slice(0, 40),
        group: String(c.group || '').slice(0, 40),
        note: String(c.note || '').slice(0, 120),
        art: c.art || 'plate',
        hidden: !!c.hidden,
        sort: i
      }));
      saveDb();
      broadcast('menu', { changed: true });
    }
    return send(res, 200, { categories: db.categories });
  }

  if (pathname === '/api/admin/settings' && method === 'PUT') {
    if (!requireAdmin()) return;
    const b = await readBody(req);
    const s = db.settings;
    const num = (v, min, max, dflt) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
    };
    if (b.cafeName !== undefined) s.cafeName = String(b.cafeName).slice(0, 40);
    if (b.tagline !== undefined) s.tagline = String(b.tagline).slice(0, 80);
    if (b.address !== undefined) s.address = String(b.address).slice(0, 120);
    if (b.phone !== undefined) s.phone = String(b.phone).slice(0, 20);
    if (b.upiId !== undefined) s.upiId = String(b.upiId).slice(0, 60);
    if (b.sessionMinutes !== undefined) s.sessionMinutes = num(b.sessionMinutes, 1, 720, 30);
    if (b.taxPercent !== undefined) s.taxPercent = num(b.taxPercent, 0, 40, 5);
    if (b.taxLabel !== undefined) s.taxLabel = String(b.taxLabel).slice(0, 12);
    if (b.serviceChargePercent !== undefined) s.serviceChargePercent = num(b.serviceChargePercent, 0, 30, 0);
    if (b.tableCount !== undefined) s.tableCount = num(b.tableCount, 1, 200, 16);
    if (b.retentionMonths !== undefined) s.retentionMonths = num(b.retentionMonths, 0, 60, 6);
    if (b.acceptingOrders !== undefined) s.acceptingOrders = !!b.acceptingOrders;
    if (b.closedMessage !== undefined) s.closedMessage = String(b.closedMessage).slice(0, 160);
    saveDb(true);
    broadcast('settings', s);
    return send(res, 200, s);
  }

  if (pathname === '/api/admin/export' && method === 'GET') {
    if (!requireAdmin()) return;
    // ?date=YYYY-MM-DD for one day, ?month=YYYY-MM for one month, neither for the lot
    let scope = db.orders, tag = 'all';
    if (query.date) { const [f, t] = dayWindow(query.date); scope = scope.filter(o => o.placedAt >= f && o.placedAt < t); tag = query.date; }
    else if (query.month) { const [f, t] = monthWindow(query.month); scope = scope.filter(o => o.placedAt >= f && o.placedAt < t); tag = query.month; }

    const rows = [['Order', 'Date', 'Time', 'Table', 'Guest', 'Items', 'Subtotal', 'Service', 'Tax', 'Total', 'Status', 'Paid', 'Mode']];
    for (const o of scope) {
      const d = new Date(o.placedAt);
      rows.push([
        o.num, todayKey(d), d.toLocaleTimeString('en-IN'), o.table, o.customerName || '',
        o.items.map(i => `${i.qty}x ${i.name}`).join(' | '),
        o.subtotal, o.service, o.tax, o.total, o.status, o.paid ? 'Yes' : 'No', o.paymentMode || ''
      ]);
    }
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="tangerrine-orders-${tag}.csv"`
    });
    return res.end('\uFEFF' + csv);
  }

  if (pathname === '/api/admin/reset' && method === 'POST') {
    if (!requireAdmin()) return;
    const b = await readBody(req);
    if (b.what === 'orders') { db.orders = []; db.counters = { day: '', seq: 0 }; }
    else if (b.what === 'menu') { db.menu = buildMenu(); db.categories = CATEGORIES.map((c, i) => ({ ...c, sort: i, hidden: false })); }
    else if (b.what === 'sessions') { db.sessions = {}; }
    else return send(res, 400, { error: 'Nothing selected to reset' });
    saveDb(true);
    broadcast('menu', { changed: true });
    return send(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/sessions' && method === 'GET') {
    if (!requireStaff()) return;
    const now = Date.now();
    const live = Object.values(db.sessions)
      .filter(s => s.expiresAt > now)
      .map(s => ({ id: s.id, table: s.table, msLeft: s.expiresAt - now, orders: s.orderIds.length, startedAt: s.startedAt }))
      .sort((a, b) => a.msLeft - b.msLeft);
    return send(res, 200, { sessions: live });
  }

  return send(res, 404, { error: 'Unknown endpoint' });
}

/* ------------------------------ boot ------------------------------ */

loadDb();

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(req.url.split('?')[0]);
  const query = parseQuery(req.url);

  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, X-Auth',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
    });
    return res.end();
  }

  // hosts ping this every few seconds to decide whether the app is alive
  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
    return res.end('ok');
  }

  if (pathname.startsWith('/api/')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return api(req, res, pathname, query).catch(err => {
      console.error('API error:', err.message);
      if (!res.headersSent) send(res, 500, { error: 'Something went wrong on our side' });
    });
  }

  serveStatic(req, res, pathname);
});

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

server.listen(PORT, () => {
  const line = '  ' + '\u2500'.repeat(52);

  if (HOSTED) {
    // never print the passwords here \u2014 host logs are not a private place
    console.log(`\n  \x1b[32m\u25CF\x1b[0m  Tangerrine is up on port ${PORT}\n${line}`);
    console.log('  Guests /   \u00B7   Counter /client   \u00B7   Owner /admin');
    console.log(`  Data file  ${DATA_FILE}`);
    console.log(`  Table sessions last ${db.settings.sessionMinutes} minutes.`);
    if (!process.env.DATA_DIR && !process.env.DATA_FILE) {
      console.log(`${line}`);
      console.log('  \x1b[33m!\x1b[0m  This copy is saving to the container\u2019s own disk, which your');
      console.log('     host wipes on every deploy and restart \u2014 orders and menu edits');
      console.log('     will not survive. Attach a disk and set DATA_DIR to where it');
      console.log('     is mounted, or download Orders \u2192 CSV before each deploy.');
    }
    console.log('');
    return;
  }

  const ip = lanAddress();
  console.log(`\n  \x1b[32m\u25CF\x1b[0m  Tangerrine is running\n${line}`);
  console.log(`  Guests (QR)   http://${ip}:${PORT}/`);
  console.log(`  Counter       http://${ip}:${PORT}/client`);
  console.log(`  Owner         http://${ip}:${PORT}/admin`);
  console.log(line);
  console.log(`  Counter password : ${PASSWORDS.client}`);
  console.log(`  Owner password   : ${PASSWORDS.admin}`);
  console.log(`  Table sessions last ${db.settings.sessionMinutes} minutes.`);
  console.log(`  Point your QR code at  http://${ip}:${PORT}/\n  Stop the server with Ctrl+C.\n`);
});

/* A host stops the old copy with SIGTERM the moment a new one is healthy.
   Writes are debounced by 250ms, so flush before letting the process go or
   the last order of the deploy is lost. */
let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
  catch (e) { console.error('Could not write data.json on the way out:', e.message); }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 4000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
