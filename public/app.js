/* Tangerrine — shared front-end helpers */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const money = n => '\u20B9' + Number(n || 0).toLocaleString('en-IN', {
  minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2,
  maximumFractionDigits: 2
});

const artSvg = (key, cls = 'art') =>
  `<svg class="${cls}" aria-hidden="true"><use href="#art-${key || 'plate'}"></use></svg>`;

function clock(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const hhmm = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

/* ------------------------------- toasts -------------------------------- */

function toast(msg, kind = '') {
  let host = $('#toasts');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toasts';
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .25s ease, transform .25s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(-8px)';
    setTimeout(() => el.remove(), 260);
  }, kind === 'bad' ? 4200 : 2600);
}

/* --------------------------------- api --------------------------------- */

const Auth = {
  key: 'tg_token_' + (location.pathname.includes('admin') ? 'admin' : 'client'),
  get token() { return localStorage.getItem(this.key) || ''; },
  set token(v) { v ? localStorage.setItem(this.key, v) : localStorage.removeItem(this.key); },
  clear() { localStorage.removeItem(this.key); }
};

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (Auth.token) headers['X-Auth'] = Auth.token;
  const res = await fetch(path, {
    ...opts,
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  let data = null;
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('json')) { try { data = await res.json(); } catch (_) {} }
  if (!res.ok) {
    const err = new Error((data && (data.error || data.message)) || 'Could not reach the kitchen. Check your connection.');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

/* ------------------------------- sheets -------------------------------- */

function openSheet(sheet, scrim) {
  scrim.classList.add('open');
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const f = sheet.querySelector('[data-autofocus]');
  if (f) setTimeout(() => f.focus(), 260);
}
function closeSheet(sheet, scrim) {
  scrim.classList.remove('open');
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ------------------------- staff live connection ----------------------- */

function liveStream(onEvent, onStatus) {
  let es = null, retry = null;

  function connect() {
    if (!Auth.token) return;
    try { es = new EventSource('/api/events?token=' + encodeURIComponent(Auth.token)); }
    catch (_) { return schedule(); }

    es.addEventListener('hello', () => onStatus && onStatus(true));
    ['order:new', 'order:update', 'order:delete', 'menu', 'settings', 'session'].forEach(name => {
      es.addEventListener(name, e => {
        let payload = null;
        try { payload = JSON.parse(e.data); } catch (_) {}
        onEvent(name, payload);
      });
    });
    es.onerror = () => { onStatus && onStatus(false); es.close(); schedule(); };
  }

  function schedule() {
    clearTimeout(retry);
    retry = setTimeout(connect, 3500);
  }

  connect();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (!es || es.readyState === 2)) connect();
  });
  return { close: () => { clearTimeout(retry); es && es.close(); } };
}

/* ------------------------------ order chime ---------------------------- */

const Chime = {
  ctx: null,
  enabled: localStorage.getItem('tg_sound') !== 'off',
  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('tg_sound', this.enabled ? 'on' : 'off');
    if (this.enabled) this.play();
    return this.enabled;
  },
  play() {
    if (!this.enabled) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const now = this.ctx.currentTime;
      [880, 1174.7].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, now + i * 0.14);
        gain.gain.linearRampToValueAtTime(0.22, now + i * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.42);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.45);
      });
    } catch (_) {}
  }
};

/* ---------------------------- password gate ---------------------------- */

function mountGate({ role, title, sub, onPass }) {
  const gate = document.createElement('div');
  gate.className = 'gate';
  gate.innerHTML = `
    <form class="gate-card" autocomplete="off">
      <svg class="leaf" viewBox="0 0 100 100" fill="none" stroke="currentColor"
           stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M50 92V44"/>
        <path d="M50 66c-14-2-24-13-25-27 15 1 24 12 25 27z"/>
        <path d="M50 66c14-2 24-13 25-27-15 1-24 12-25 27z"/>
        <path d="M50 44c-9-3-14-11-13-20 9 3 14 11 13 20z"/>
        <path d="M50 44c9-3 14-11 13-20-9 3-14 11-13 20z"/>
      </svg>
      <h1 class="wordmark" style="justify-content:center"><span class="dot"></span>${esc(title)}</h1>
      <p>${esc(sub)}</p>
      <div class="field">
        <label for="gate-pw">Password</label>
        <input class="input" id="gate-pw" type="password" data-autofocus
               autocomplete="current-password" placeholder="Enter password">
      </div>
      <div class="gate-err" role="alert"></div>
      <button class="btn primary block" style="margin-top:.7rem" type="submit">Sign in</button>
    </form>`;
  document.body.appendChild(gate);

  const form = $('form', gate);
  const pw   = $('#gate-pw', gate);
  const err  = $('.gate-err', gate);
  setTimeout(() => pw.focus(), 120);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    err.textContent = '';
    const btn = $('button', form);
    btn.disabled = true;
    btn.textContent = 'Checking\u2026';
    try {
      const r = await api('/api/auth', { method: 'POST', body: { role, password: pw.value } });
      Auth.token = r.token;
      gate.remove();
      onPass();
    } catch (ex) {
      err.textContent = ex.message;
      pw.select();
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  });
  return gate;
}
