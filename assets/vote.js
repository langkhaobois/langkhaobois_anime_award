import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const $ = (sel) => document.querySelector(sel);
const el = (tag, props = {}, ...children) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const c of children) if (c != null) n.append(c);
  return n;
};

const main = $('#main');
const nav = $('#cat-nav');
const bar = $('#bar');
const barCount = $('#bar-count');
const submitBtn = $('#submit-btn');
const dialog = $('#confirm');
const confirmBtn = $('#confirm-btn');
const submitError = $('#submit-error');

let poll;
/** @type {Map<string, string[]>} category id -> anime ids */
const picks = new Map();
const key = (k) => `animevote:${poll.pollId}:${k}`;

// ---------- storage ----------
const store = {
  get(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
  },
  del(k) {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  },
};

function clientId() {
  let id = store.get('animevote:client_id');
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : fallbackUuid();
    store.set('animevote:client_id', id);
  }
  return id;
}
function fallbackUuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// ---------- toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ---------- api ----------
const configured = !SUPABASE_URL.includes('YOUR-PROJECT');
const apiHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

async function isPollOpen() {
  if (!configured) return true;
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/polls?id=eq.${encodeURIComponent(poll.pollId)}&select=is_open`,
      { headers: apiHeaders },
    );
    if (!r.ok) return true;
    const rows = await r.json();
    return rows.length === 0 ? true : rows[0].is_open;
  } catch {
    return true; // ถ้าเช็กไม่ได้ ให้ลองส่งตอน submit แล้วให้เซิร์ฟเวอร์ตัดสิน
  }
}

// ---------- countdown ----------
let closesAt = null; // ms
let countdownTimer;
const isClosed = () => closesAt != null && Date.now() >= closesAt;
const pad = (n) => String(n).padStart(2, '0');

function deadlineText() {
  // แสดงเป็น 23:59 ของวันสุดท้าย (เวลาปิดจริงคือเที่ยงคืน)
  const d = new Date(closesAt - 60_000);
  const date = d.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false });
  return `${date} ${time} น. (เวลาไทย)`;
}

function startCountdown() {
  const box = $('#countdown');
  if (closesAt == null) return;
  box.hidden = false;
  $('#cd-deadline').textContent = `ปิดรับโหวต ${deadlineText()}`;
  const tick = () => {
    const left = closesAt - Date.now();
    if (left <= 0) {
      clearInterval(countdownTimer);
      box.classList.add('ended');
      $('#cd-label').textContent = 'ปิดรับโหวตแล้ว';
      $('#cd-units').hidden = true;
      $('#bar-deadline').textContent = 'ปิดรับโหวตแล้ว';
      onClosed();
      return;
    }
    const s = Math.floor(left / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    $('#cd-d').textContent = d;
    $('#cd-h').textContent = pad(h);
    $('#cd-m').textContent = pad(m);
    $('#cd-s').textContent = pad(sec);
    box.classList.toggle('urgent', left < 3600_000);
    $('#bar-deadline').textContent =
      `ปิดใน ${d ? `${d} วัน ` : ''}${pad(h)}:${pad(m)}:${pad(sec)}`;
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

// หมดเวลา (ใช้นาฬิกาของเครื่องผู้โหวต): ปิดปุ่มส่ง แต่ยังเปิดดูรายการได้
function onClosed() {
  if (dialog.open) dialog.close();
  submitBtn.disabled = true;
  submitBtn.textContent = 'หมดเวลาโหวต';
}

const ERRORS = {
  poll_closed: 'ปิดรับโหวตแล้ว',
  empty_ballot: 'ยังไม่ได้เลือกเรื่องใดเลย',
  too_many_choices: 'มีหมวดที่เลือกเกินจำนวนที่กำหนด',
  invalid_category: 'ข้อมูลหมวดไม่ตรงกับเซิร์ฟเวอร์ ลองรีเฟรชหน้า',
  invalid_option: 'ข้อมูลตัวเลือกไม่ตรงกับเซิร์ฟเวอร์ ลองรีเฟรชหน้า',
  duplicate_option: 'มีตัวเลือกซ้ำ',
};

async function sendBallot(selections) {
  if (!configured) throw new Error('ยังไม่ได้ตั้งค่า Supabase ใน assets/config.js');
  let r;
  try {
    r = await fetch(`${SUPABASE_URL}/rest/v1/ballots`, {
      method: 'POST',
      headers: { ...apiHeaders, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({
        poll_id: poll.pollId,
        selections,
        client_id: clientId(),
        user_agent: navigator.userAgent,
      }),
    });
  } catch {
    throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่');
  }
  if (r.ok) return;
  let msg = '';
  try { msg = (await r.json()).message ?? ''; } catch { /* ignore */ }
  const code = msg.split(':')[0];
  throw new Error(ERRORS[code] ?? `ส่งไม่สำเร็จ (${r.status}) ลองใหม่อีกครั้ง`);
}

// ---------- state ----------
function selectionsObject() {
  const out = {};
  for (const c of poll.categories) {
    const ids = picks.get(c.id);
    if (ids?.length) out[c.id] = [...ids];
  }
  return out;
}

function saveDraft() {
  store.set(key('draft'), selectionsObject());
}

function loadDraft() {
  const d = store.get(key('draft'));
  if (!d || typeof d !== 'object') return;
  for (const c of poll.categories) {
    const valid = new Set(c.options.map((o) => o.id));
    const ids = (Array.isArray(d[c.id]) ? d[c.id] : []).filter((id) => valid.has(id)).slice(0, c.maxChoices);
    if (ids.length) picks.set(c.id, ids);
  }
}

// ---------- render: ballot ----------
function renderBallot() {
  main.replaceChildren();
  nav.replaceChildren();

  for (const c of poll.categories) {
    const counter = el('span', { className: 'counter' });
    const list = el('ul', { className: 'opts', role: 'list' });
    const section = el(
      'section',
      { className: 'cat', id: `cat-${c.id}` },
      el('div', { className: 'cat-head' },
        el('h2', { textContent: c.name }),
        counter),
      el('p', { className: 'cat-hint muted', textContent: `เลือกได้ไม่เกิน ${c.maxChoices} เรื่อง · ${c.options.length} เรื่องในหมวด` }),
      list,
    );
    section.setAttribute('aria-labelledby', `h-${c.id}`);
    section.querySelector('h2').id = `h-${c.id}`;

    for (const o of c.options) {
      const btn = el('button', { type: 'button', className: 'opt', title: o.title },
        poster(o),
        el('span', { className: 'mark', ariaHidden: 'true' }),
        el('span', { className: 'opt-title', textContent: o.title }));
      btn.dataset.cat = c.id;
      btn.dataset.id = o.id;
      btn.addEventListener('click', () => toggle(c, o.id));
      list.append(el('li', {}, btn));
    }
    main.append(section);

    const chip = el('a', { className: 'chip', href: `#cat-${c.id}` },
      el('span', { textContent: c.name }),
      el('span', { className: 'chip-badge' }));
    chip.dataset.cat = c.id;
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    nav.append(chip);
  }

  bar.hidden = false;
  refresh();
  observeSections();
}

// รูปโปสเตอร์ ถ้าไม่มีรูป (หรือโหลดไม่ได้) จะแสดงสีกับตัวอักษรย่อแทน
function poster(o) {
  let h = 0;
  for (const ch of o.id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const initials = o.title
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  const box = el('span', { className: 'poster', ariaHidden: 'true' },
    el('span', { className: 'poster-ph', textContent: initials }));
  box.style.setProperty('--h', h);
  if (o.image) {
    const img = el('img', { src: o.image, alt: '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => img.remove());
    box.append(img);
  }
  return box;
}

function clearAll() {
  if (!picks.size) return;
  if (!confirm('ล้างตัวเลือกทั้งหมดทุกหมวด?')) return;
  picks.clear();
  saveDraft();
  refresh();
  toast('ล้างตัวเลือกทั้งหมดแล้ว');
}
$('#clear-btn').addEventListener('click', clearAll);

function toggle(cat, animeId) {
  const cur = picks.get(cat.id) ?? [];
  if (cur.includes(animeId)) {
    picks.set(cat.id, cur.filter((x) => x !== animeId));
  } else if (cur.length >= cat.maxChoices) {
    toast(`${cat.name} เลือกได้สูงสุด ${cat.maxChoices} เรื่อง แตะเรื่องที่เลือกไว้เพื่อยกเลิก`);
    navigator.vibrate?.(40);
    return;
  } else {
    picks.set(cat.id, [...cur, animeId]);
  }
  saveDraft();
  refresh();
}

function refresh() {
  let total = 0;
  let cats = 0;
  for (const c of poll.categories) {
    const ids = picks.get(c.id) ?? [];
    total += ids.length;
    if (ids.length) cats++;
    const section = document.getElementById(`cat-${c.id}`);
    section.classList.toggle('full', ids.length >= c.maxChoices);
    section.querySelector('.counter').textContent = `${ids.length}/${c.maxChoices}`;
    section.querySelector('.counter').classList.toggle('on', ids.length > 0);
    for (const btn of section.querySelectorAll('.opt')) {
      btn.setAttribute('aria-pressed', String(ids.includes(btn.dataset.id)));
    }
    const chip = nav.querySelector(`[data-cat="${c.id}"]`);
    chip.classList.toggle('done', ids.length > 0);
    chip.querySelector('.chip-badge').textContent = ids.length ? String(ids.length) : '';
  }
  barCount.innerHTML = total
    ? `เลือกแล้ว <b>${total}</b> เรื่อง · <b>${cats}</b>/${poll.categories.length} หมวด`
    : 'ยังไม่ได้เลือก';
  submitBtn.disabled = total === 0 || isClosed();
  $('#clear-btn').disabled = total === 0;
}

function observeSections() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id.slice(4);
        for (const chip of nav.children) {
          const active = chip.dataset.cat === id;
          chip.classList.toggle('active', active);
          if (active) {
            nav.scrollTo({ left: chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' });
          }
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  for (const s of main.querySelectorAll('.cat')) io.observe(s);
}

// ---------- confirm & submit ----------
function summaryList(selections) {
  const frag = document.createDocumentFragment();
  const skipped = [];
  for (const c of poll.categories) {
    const ids = selections[c.id];
    if (!ids?.length) { skipped.push(c.name); continue; }
    const titles = ids.map((id) => c.options.find((o) => o.id === id)?.title ?? id);
    frag.append(
      el('div', { className: 'sum-row' },
        el('div', { className: 'sum-cat', textContent: c.name }),
        el('ul', {}, ...titles.map((t) => el('li', { textContent: t })))),
    );
  }
  if (skipped.length) {
    frag.append(
      el('div', { className: 'sum-row skipped' },
        el('div', { className: 'sum-cat', textContent: `หมวดที่ข้าม (${skipped.length})` }),
        el('div', { className: 'muted', textContent: skipped.join(' · ') })),
    );
  }
  return frag;
}

submitBtn.addEventListener('click', () => {
  submitError.hidden = true;
  $('#confirm-list').replaceChildren(summaryList(selectionsObject()));
  dialog.showModal();
});

confirmBtn.addEventListener('click', async () => {
  const selections = selectionsObject();
  if (!Object.keys(selections).length) return;
  if (isClosed()) { onClosed(); return; }
  confirmBtn.disabled = true;
  confirmBtn.textContent = 'กำลังส่ง…';
  submitError.hidden = true;
  try {
    await sendBallot(selections);
    store.set(key('voted'), { at: new Date().toISOString(), selections });
    store.del(key('draft'));
    dialog.close();
    renderVoted(selections, true);
  } catch (err) {
    submitError.textContent = err.message;
    submitError.hidden = false;
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'ยืนยันส่งโหวต';
  }
});

// ---------- render: states ----------
function renderVoted(selections, justNow) {
  bar.hidden = true;
  nav.replaceChildren();
  nav.hidden = true;
  main.replaceChildren(
    el('section', { className: 'done-card' },
      el('div', { className: 'done-icon', ariaHidden: 'true', textContent: '✓' }),
      el('h2', { textContent: justNow ? 'ส่งโหวตเรียบร้อย ขอบคุณ!' : 'คุณโหวตไปแล้ว' }),
      el('p', { className: 'muted', textContent: 'ติดตามประกาศผลได้ในคอมมูนิตี้' }),
      selections ? el('div', { className: 'confirm-list' }, summaryList(selections)) : null),
  );
  window.scrollTo({ top: 0 });
}

function renderMessage(title, text) {
  bar.hidden = true;
  nav.hidden = true;
  main.replaceChildren(
    el('section', { className: 'done-card' },
      el('h2', { textContent: title }),
      el('p', { className: 'muted', textContent: text })),
  );
}

// ---------- boot ----------
async function boot() {
  try {
    const r = await fetch('data/poll.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    poll = await r.json();
  } catch {
    renderMessage('โหลดข้อมูลไม่สำเร็จ', 'ลองรีเฟรชหน้าอีกครั้ง');
    return;
  }

  document.title = `โหวตอนิเมะ — ${poll.title}`;
  $('#poll-title').textContent = poll.title;
  const maxes = new Set(poll.categories.map((c) => c.maxChoices));
  if (maxes.size === 1) $('#max-hint').textContent = [...maxes][0];

  closesAt = poll.closesAt ? Date.parse(poll.closesAt) : null;

  const voted = store.get(key('voted'));
  if (voted) {
    renderVoted(voted.selections, false);
    startCountdown();
    return;
  }

  if (!(await isPollOpen())) {
    renderMessage('ปิดรับโหวตแล้ว', 'ขอบคุณที่ให้ความสนใจ ติดตามประกาศผลได้ในคอมมูนิตี้');
    return;
  }

  loadDraft();
  renderBallot();
  startCountdown();
}

boot();
