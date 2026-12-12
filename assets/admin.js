import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const app = document.getElementById('app');
const el = (tag, props = {}, ...children) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const c of children) if (c != null) n.append(c);
  return n;
};
const fmt = new Intl.NumberFormat('th-TH');
const pct = (n, d) => (d ? `${((n / d) * 100).toFixed(1)}%` : '—');

function message(title, text) {
  app.replaceChildren(
    el('section', { className: 'done-card' },
      el('h2', { textContent: title }),
      el('p', { className: 'muted', textContent: text })),
  );
}

if (SUPABASE_URL.includes('YOUR-PROJECT')) {
  message('ยังไม่ได้ตั้งค่า', 'ใส่ SUPABASE_URL และ SUPABASE_ANON_KEY ใน assets/config.js ก่อน');
  throw new Error('not configured');
}

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let poll;
let data; // { tally, summary, total }
const posters = new Map(); // anime id -> image path

// ---------- auth ----------
// Supabase ล็อกอินด้วยอีเมล: พิมพ์แค่ชื่อผู้ใช้ได้ ระบบเติมโดเมนให้ (พิมพ์อีเมลเต็มก็ได้)
const USERNAME_DOMAIN = 'langkhaobois.local';
const toEmail = (v) => {
  const s = String(v).trim().toLowerCase();
  return s.includes('@') ? s : `${s}@${USERNAME_DOMAIN}`;
};

function showLogin(errorText) {
  app.replaceChildren(document.getElementById('tpl-login').content.cloneNode(true));
  const form = document.getElementById('login-form');
  const err = document.getElementById('login-error');
  if (errorText) { err.textContent = errorText; err.hidden = false; }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    err.hidden = true;
    const fd = new FormData(form);
    const { error } = await sb.auth.signInWithPassword({
      email: toEmail(fd.get('email')),
      password: fd.get('password'),
    });
    btn.disabled = false;
    if (error) {
      err.textContent = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
      err.hidden = false;
      return;
    }
    start();
  });
}

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return showLogin();

  const { data: isAdmin, error } = await sb.rpc('is_admin');
  if (error || !isAdmin) {
    await sb.auth.signOut();
    return showLogin('บัญชีนี้ไม่มีสิทธิ์แอดมิน');
  }
  showDashboard();
}

// ---------- data ----------
async function load() {
  const [tally, summary, count] = await Promise.all([
    sb.from('vote_tally')
      .select('category_order, category_id, category_name, option_order, anime_id, title, votes')
      .eq('poll_id', poll.pollId)
      .order('category_order')
      .order('votes', { ascending: false })
      .order('option_order')
      .limit(5000),
    sb.from('vote_category_summary')
      .select('category_id, category_name, ballots')
      .eq('poll_id', poll.pollId),
    sb.from('ballots').select('id', { count: 'exact', head: true }).eq('poll_id', poll.pollId),
  ]);
  for (const r of [tally, summary, count]) if (r.error) throw r.error;
  return {
    tally: tally.data,
    summary: Object.fromEntries(summary.data.map((s) => [s.category_id, s.ballots])),
    total: count.count ?? 0,
  };
}

async function loadAllBallots() {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data: page, error } = await sb
      .from('ballots')
      .select('id, created_at, client_id, user_id, selections')
      .eq('poll_id', poll.pollId)
      .order('created_at')
      .order('id')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

// ---------- render ----------
function showDashboard() {
  app.replaceChildren(document.getElementById('tpl-dash').content.cloneNode(true));
  document.getElementById('dash-title').textContent = `ผลโหวต · ${poll.title}`;
  document.getElementById('btn-refresh').addEventListener('click', refresh);
  document.getElementById('btn-logout').addEventListener('click', async () => {
    await sb.auth.signOut();
    showLogin();
  });
  document.getElementById('btn-csv-tally').addEventListener('click', exportTally);
  document.getElementById('btn-csv-raw').addEventListener('click', (e) => exportRaw(e.currentTarget));
  refresh();
}

async function refresh() {
  const updated = document.getElementById('dash-updated');
  updated.textContent = 'กำลังโหลด…';
  try {
    data = await load();
  } catch (err) {
    updated.textContent = `โหลดไม่สำเร็จ: ${err.message}`;
    return;
  }
  updated.textContent = `อัปเดตล่าสุด ${new Date().toLocaleString('th-TH')}`;
  renderStats();
  renderTallies();
}

function renderStats() {
  const picks = data.tally.reduce((n, r) => n + r.votes, 0);
  const stat = (label, value) =>
    el('div', { className: 'stat' },
      el('div', { className: 'stat-label', textContent: label }),
      el('div', { className: 'stat-value', textContent: value }));
  document.getElementById('stats').replaceChildren(
    stat('บัตรโหวตทั้งหมด', fmt.format(data.total)),
    stat('จำนวนเรื่องที่ถูกเลือกรวม', fmt.format(picks)),
    stat('เฉลี่ยต่อบัตร', data.total ? (picks / data.total).toFixed(1) : '—'),
  );
}

function groupByCategory() {
  const groups = new Map();
  for (const r of data.tally) {
    if (!groups.has(r.category_id)) groups.set(r.category_id, { name: r.category_name, rows: [] });
    groups.get(r.category_id).rows.push(r);
  }
  return groups;
}

function ranked(rows) {
  // อันดับร่วมเมื่อคะแนนเท่ากัน (1, 2, 2, 4)
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.votes !== rows[i - 1].votes) rank = i + 1;
    return { ...r, rank };
  });
}

function renderTallies() {
  const box = document.getElementById('tallies');
  box.replaceChildren();
  for (const [catId, g] of groupByCategory()) {
    const ballots = data.summary[catId] ?? 0;
    const max = g.rows[0]?.votes || 0;
    const all = ranked(g.rows);
    // 5 อันดับแรก (รวมเรื่องที่คะแนนเสมออันดับ 5) เฉพาะเรื่องที่มีคะแนน
    const top = all.filter((r) => r.votes > 0 && r.rank <= TOP_N);
    const rest = all.filter((r) => !top.includes(r));

    const card = el('section', { className: 'tally' },
      el('div', { className: 'tally-head' },
        el('h2', { textContent: g.name }),
        el('span', { className: 'muted', textContent: `${fmt.format(ballots)} บัตร (${pct(ballots, data.total)})` })),
      top.length
        ? el('ol', { className: 'top' }, ...top.map((r) => topRow(r, max, ballots)))
        : el('p', { className: 'muted empty', textContent: 'ยังไม่มีคะแนนในหมวดนี้' }));

    if (rest.length && top.length) {
      card.append(
        el('details', { className: 'more' },
          el('summary', { textContent: `ดูอันดับอื่น (${rest.length})` }),
          el('ol', { className: 'top compact' }, ...rest.map((r) => topRow(r, max, ballots, true)))));
    }
    box.append(card);
  }
}

const TOP_N = 5;

function topRow(r, max, ballots, compact = false) {
  const img = posters.get(r.anime_id);
  return el('li', { className: `top-row${r.rank === 1 && r.votes ? ' first' : ''}` },
    el('span', { className: 'top-rank', textContent: r.votes ? r.rank : '–' }),
    compact
      ? null
      : img
        ? el('img', { className: 'top-thumb', src: img, alt: '', loading: 'lazy' })
        : el('span', { className: 'top-thumb' }),
    el('div', { className: 'top-main' },
      el('div', { className: 'top-title', textContent: r.title, title: r.title }),
      el('div', { className: 'top-bar' },
        el('div', { className: 'top-fill', style: `width:${max ? (r.votes / max) * 100 : 0}%` }))),
    el('div', { className: 'row-votes' },
      fmt.format(r.votes), el('br'),
      el('small', { textContent: pct(r.votes, ballots) })));
}

// ---------- CSV ----------
function csvCell(v) {
  const s = v == null ? '' : String(v);
  // กันสูตรใน Excel และ escape เครื่องหมายคำพูด
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function download(filename, header, rows) {
  const body = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' });
  const a = el('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

function exportTally() {
  if (!data) return;
  const rows = [];
  for (const [catId, g] of groupByCategory()) {
    const ballots = data.summary[catId] ?? 0;
    for (const r of ranked(g.rows)) {
      rows.push([g.name, r.rank, r.title, r.anime_id, r.votes, ballots, ballots ? ((r.votes / ballots) * 100).toFixed(2) : '']);
    }
  }
  download(
    `${poll.pollId}-tally-${stamp()}.csv`,
    ['category', 'rank', 'title', 'anime_id', 'votes', 'category_ballots', 'percent_of_category_ballots'],
    rows,
  );
}

async function exportRaw(btn) {
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = 'กำลังดึงข้อมูล…';
  try {
    const ballots = await loadAllBallots();
    const titles = new Map();
    const catNames = new Map();
    for (const c of poll.categories) {
      catNames.set(c.id, c.name);
      for (const o of c.options) titles.set(o.id, o.title);
    }
    const rows = [];
    for (const b of ballots) {
      for (const c of poll.categories) {
        for (const animeId of b.selections?.[c.id] ?? []) {
          rows.push([b.id, b.created_at, b.client_id, b.user_id, c.name, animeId, titles.get(animeId) ?? '']);
        }
      }
    }
    download(
      `${poll.pollId}-ballots-${stamp()}.csv`,
      ['ballot_id', 'created_at', 'client_id', 'user_id', 'category', 'anime_id', 'title'],
      rows,
    );
  } catch (err) {
    alert(`ดึงข้อมูลไม่สำเร็จ: ${err.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
}

// ---------- boot ----------
try {
  poll = await (await fetch('data/poll.json', { cache: 'no-cache' })).json();
  for (const c of poll.categories) for (const o of c.options) if (o.image) posters.set(o.id, o.image);
} catch {
  message('โหลดข้อมูลไม่สำเร็จ', 'ไม่พบ data/poll.json');
  throw new Error('poll.json');
}
sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') showLogin();
});
start();
