/* End-to-end check of the ordering flow. Run: node test.js */
const { spawn } = require('child_process');
const fs = require('fs');

const BASE = 'http://127.0.0.1:3111';
let pass = 0, fail = 0;

function ok(label, cond, extra = '') {
  if (cond) { pass++; console.log(`  \x1b[32m\u2713\x1b[0m ${label}${extra ? '  ' + extra : ''}`); }
  else { fail++; console.log(`  \x1b[31m\u2717\x1b[0m ${label}  ${extra}`); }
}

async function call(path, opts = {}) {
  const res = await fetch(BASE + path, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(opts.token ? { 'X-Auth': opts.token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  return { status: res.status, json, text };
}

(async () => {
  try { fs.unlinkSync(__dirname + '/data.json'); } catch (_) {}

  const srv = spawn('node', [__dirname + '/server.js'], {
    env: { ...process.env, PORT: '3111' }, stdio: ['ignore', 'pipe', 'pipe']
  });
  let bootLog = '';
  srv.stdout.on('data', d => bootLog += d);
  srv.stderr.on('data', d => bootLog += d);
  await new Promise(r => setTimeout(r, 1200));

  console.log('\n\x1b[1mGUEST\x1b[0m');
  let r = await call('/api/bootstrap');
  ok('menu loads without a session', r.status === 200 && r.json.menu.length > 70,
     `${r.json.menu.length} items, ${r.json.categories.length} sections`);
  ok('no session until they choose a table', r.json.session === null);

  const pasta = r.json.menu.find(m => m.name === 'Classic Pesto');
  const latte = r.json.menu.find(m => m.name === 'Latte');
  ok('printed prices carried over', pasta.price === 400 && latte.price === 215,
     `Classic Pesto \u20B9${pasta.price}, Latte \u20B9${latte.price}`);
  ok('pasta has both choice groups', pasta.options.length === 2,
     pasta.options.map(g => g.name).join(' + '));

  r = await call('/api/session', { method: 'POST', body: { table: '7' } });
  const sid = r.json.id;
  ok('table session opens', r.status === 200 && !!sid);
  ok('window is 30 minutes', Math.round(r.json.msLeft / 60000) === 30, `${Math.round(r.json.msLeft / 60000)} min`);

  console.log('\n\x1b[1mORDER PRICING\x1b[0m');
  r = await call('/api/orders', {
    method: 'POST',
    body: {
      sessionId: sid, table: '7', customerName: 'Riya', note: 'less spicy',
      items: [
        { itemId: pasta.id, qty: 2, note: 'extra hot',
          options: [{ group: 'Choice of pasta', label: 'Spaghetti' }, { group: 'Choice of protein', label: 'Chicken' }],
          addons: [{ label: 'Parmesan' }] },
        { itemId: latte.id, qty: 1 }
      ]
    }
  });
  const order = r.json;
  ok('order accepted', r.status === 201, `#${order.num}`);
  const line = order.items[0];
  // 400 base + 25 chicken + 90 parmesan = 515 x2 = 1030 ; + latte 215 = 1245 ; +5% = 1307.25
  ok('option + addon priced onto the line', line.unitPrice === 515,
     `400 + 25 chicken + 90 parmesan = \u20B9${line.unitPrice}`);
  ok('line total multiplies by qty', line.lineTotal === 1030);
  ok('subtotal correct', order.subtotal === 1245, `\u20B9${order.subtotal}`);
  ok('GST 5% applied', order.tax === 62.25 && order.total === 1307.25, `tax \u20B9${order.tax}, total \u20B9${order.total}`);
  ok('per-item note kept for the kitchen', line.note === 'extra hot');
  ok('order starts as new', order.status === 'new');

  console.log('\n\x1b[1mPRICE TAMPERING\x1b[0m');
  r = await call('/api/orders', {
    method: 'POST',
    body: { sessionId: sid, table: '7', items: [{ itemId: latte.id, qty: 1, addons: [{ label: 'Free Ferrari', price: -99999 }] }] }
  });
  ok('invented add-on is ignored', r.json.total === 225.75, `\u20B9${r.json.total} (215 + 5%)`);
  const bogus = await call('/api/orders', {
    method: 'POST', body: { sessionId: sid, table: '7', items: [{ itemId: 'i999', qty: 1 }] }
  });
  ok('unknown dish rejected', bogus.status === 400);

  console.log('\n\x1b[1mSESSION EXPIRY\x1b[0m');
  r = await call('/api/orders', { method: 'POST', body: { sessionId: 'deadbeef', table: '3', items: [{ itemId: latte.id, qty: 1 }] } });
  ok('order blocked without a live session', r.status === 410 && r.json.reason === 'missing');
  r = await call('/api/session/check?id=' + sid);
  ok('session check reports time left', r.json.valid && r.json.msLeft > 0, `${Math.round(r.json.msLeft / 60000)} min left`);

  console.log('\n\x1b[1mAUTH\x1b[0m');
  r = await call('/api/orders');
  ok('counter data is locked without a password', r.status === 401);
  r = await call('/api/auth', { method: 'POST', body: { role: 'client', password: 'wrong' } });
  ok('wrong password refused', r.status === 401);
  r = await call('/api/auth', { method: 'POST', body: { role: 'client', password: 'admin1234' } });
  const clientTok = r.json.token;
  ok('counter password admin1234 works', r.status === 200 && !!clientTok);
  r = await call('/api/auth', { method: 'POST', body: { role: 'admin', password: 'admin123' } });
  const adminTok = r.json.token;
  ok('owner password admin123 works', r.status === 200 && !!adminTok);
  r = await call('/api/admin/data', { token: clientTok });
  ok('counter cannot reach owner tools', r.status === 401);

  console.log('\n\x1b[1mCOUNTER\x1b[0m');
  r = await call('/api/orders?scope=today', { token: clientTok });
  ok('counter sees today\u2019s orders', r.json.orders.length === 2, `${r.json.orders.length} orders`);
  r = await call('/api/orders/' + order.id, { method: 'PATCH', token: clientTok, body: { status: 'preparing' } });
  ok('order moves to preparing', r.json.status === 'preparing');
  r = await call('/api/orders/' + order.id, { method: 'PATCH', token: clientTok, body: { status: 'completed' } });
  ok('order moves to completed', r.json.status === 'completed');
  // the retired four-stage names must fold onto the three-stage board, never strand an order
  r = await call('/api/orders/' + order.id, { method: 'PATCH', token: clientTok, body: { status: 'ready' } });
  ok('legacy "ready" folds into preparing', r.json.status === 'preparing');
  r = await call('/api/orders/' + order.id, { method: 'PATCH', token: clientTok, body: { status: 'served' } });
  ok('legacy "served" folds into completed', r.json.status === 'completed');
  r = await call('/api/orders/' + order.id, { method: 'PATCH', token: clientTok, body: { paid: true, paymentMode: 'UPI' } });
  ok('bill settled by UPI', r.json.paid && r.json.paymentMode === 'UPI');

  r = await call('/api/my-orders?session=' + sid);
  ok('guest sees their own live status', r.json.orders.some(o => o.status === 'completed'));

  console.log('\n\x1b[1mNUMBERS\x1b[0m');
  r = await call('/api/stats?range=today', { token: clientTok });
  ok('revenue adds up', r.json.revenue === 1533, `\u20B9${r.json.revenue} = 1307.25 + 225.75`);
  ok('order count right', r.json.count === 2);
  ok('best sellers ranked', r.json.top[0].name === 'Latte' || r.json.top[0].qty >= 2, r.json.top.map(t => `${t.name} x${t.qty}`).join(', '));
  ok('open bills counted', r.json.unpaid === 1, `${r.json.unpaid} open`);
  ok('live tables counted', r.json.live === 1);

  console.log('\n\x1b[1mOWNER: MENU EDITING\x1b[0m');
  r = await call('/api/admin/item/' + latte.id, { method: 'PUT', token: adminTok, body: { price: 240 } });
  ok('price change saves', r.json.price === 240);
  r = await call('/api/bootstrap');
  ok('guests see the new price', r.json.menu.find(m => m.id === latte.id).price === 240, '\u20B9240');

  r = await call('/api/admin/item/' + latte.id, { method: 'PATCH', token: adminTok, body: { available: false } });
  r = await call('/api/bootstrap');
  ok('sold-out dish leaves the guest menu', !r.json.menu.find(m => m.id === latte.id));
  r = await call('/api/orders', { method: 'POST', body: { sessionId: sid, table: '7', items: [{ itemId: latte.id, qty: 1 }] } });
  ok('sold-out dish cannot be ordered', r.status === 400);
  await call('/api/admin/item/' + latte.id, { method: 'PATCH', token: adminTok, body: { available: true, price: 215 } });

  r = await call('/api/admin/item', { method: 'POST', token: adminTok, body: { name: 'Monsoon Special', price: 275, category: 'signature', desc: 'Test dish', art: 'beans' } });
  const newId = r.json.id;
  ok('new dish added', r.status === 201 && r.json.name === 'Monsoon Special');
  r = await call('/api/admin/item/' + newId, { method: 'DELETE', token: adminTok });
  ok('dish deleted', r.status === 200);

  console.log('\n\x1b[1mOWNER: SETTINGS\x1b[0m');
  r = await call('/api/admin/settings', { method: 'PUT', token: adminTok, body: { sessionMinutes: 45, taxPercent: 0, acceptingOrders: false } });
  ok('session window is adjustable', r.json.sessionMinutes === 45);
  r = await call('/api/orders', { method: 'POST', body: { sessionId: sid, table: '7', items: [{ itemId: pasta.id, qty: 1 }] } });
  ok('pausing the kitchen blocks new orders', r.status === 503);
  await call('/api/admin/settings', { method: 'PUT', token: adminTok, body: { sessionMinutes: 30, taxPercent: 5, acceptingOrders: true } });

  r = await call('/api/admin/settings', { method: 'PUT', token: adminTok, body: { taxPercent: 999, sessionMinutes: -5 } });
  ok('silly values get clamped', r.json.taxPercent === 40 && r.json.sessionMinutes === 1, `tax ${r.json.taxPercent}%, ${r.json.sessionMinutes} min`);
  await call('/api/admin/settings', { method: 'PUT', token: adminTok, body: { taxPercent: 5, sessionMinutes: 30 } });

  console.log('\n\x1b[1mEXPORT + PAGES\x1b[0m');
  r = await call('/api/admin/export?token=' + adminTok);
  ok('CSV exports with a header row', r.text.includes('Order') && r.text.includes('Riya'), `${r.text.split('\n').length} rows`);

  for (const p of ['/', '/client', '/admin', '/theme.css', '/app.js', '/art.js']) {
    const res = await fetch(BASE + p);
    ok(`serves ${p}`, res.status === 200);
  }
  const trav = await fetch(BASE + '/../server.js');
  ok('directory traversal blocked', trav.status === 404 || trav.status === 403);

  console.log('\n\x1b[1mSAVED TO DISK\x1b[0m');
  await new Promise(r => setTimeout(r, 500));
  const saved = JSON.parse(fs.readFileSync(__dirname + '/data.json', 'utf8'));
  ok('orders survive a restart', saved.orders.length >= 2, `${saved.orders.length} orders on disk`);
  ok('menu survives a restart', saved.menu.length > 70);

  srv.kill();
  console.log(`\n${'\u2500'.repeat(46)}`);
  console.log(fail === 0
    ? `\x1b[32m  All ${pass} checks passed.\x1b[0m`
    : `\x1b[31m  ${fail} failed\x1b[0m, ${pass} passed.`);
  console.log(`${'\u2500'.repeat(46)}\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('\nTest crashed:', e); process.exit(1); });
