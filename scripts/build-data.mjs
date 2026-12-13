// แปลงไฟล์รายชื่อ .txt เป็น data/poll.json และ supabase/seed.sql
// ใช้: node scripts/build-data.mjs [ไฟล์.txt] [--missing-images]
//
// รูปแบบไฟล์ txt: บรรทัดหัวหมวดลงท้ายด้วย "(จำนวนเรื่อง)" ตามด้วยชื่ออนิเมะบรรทัดละเรื่อง

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---- ตั้งค่าโพล ----
const POLL = {
  id: 'langkhao-2026',
  title: 'หลังเขาท้ายปี — Anime Awards 2026',
  maxChoicesPerCategory: 2,
  // หมดเวลาโหวต 24 ธ.ค. 2026 เวลา 23:59 น. เวลาไทย (หน้าเว็บนับถอยหลังและปิดปุ่มส่ง) ใส่ null ถ้าไม่มีกำหนด
  closesAt: '2026-12-25T00:00:00+07:00',
};

// ชื่อหมวดที่ต้องการให้เลือกได้ต่างจากค่าเริ่มต้น เช่น { 'Movie': 3 }
const MAX_CHOICES_OVERRIDE = {};

// แก้ข้อมูลที่ตกลงกันไว้ (ชื่อหมวด -> การแก้)
const FIXES = {
  'Mystery or Psychological': {
    remove: ['Youkoso Jitsuryoku Shijou Shugi no Kyoushitsu e 4th Season: 2-nensei-hen 1 Gakki'],
  },
  Supernatural: {
    rename: { 'Jujutsu Kaisen': 'Jujutsu Kaisen: Shimetsu Kaiyuu' },
  },
};
// ------------------------

const src = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? join(ROOT, 'หลังเขาท้ายปี.txt');
const lines = readFileSync(src, 'utf8')
  .replace(/^﻿/, '')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/∞/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const categories = [];
let cur = null;
for (const line of lines) {
  const m = line.match(/^(.+?)\s*\((\d+)\)$/);
  if (m) {
    cur = { name: m[1].trim(), declared: Number(m[2]), titles: [] };
    categories.push(cur);
  } else if (cur) {
    cur.titles.push(line);
  } else {
    throw new Error(`พบชื่อเรื่องก่อนหัวหมวด: ${line}`);
  }
}

const titleToId = new Map();
const idToTitle = new Map();
const animeId = (title) => {
  if (titleToId.has(title)) return titleToId.get(title);
  // จำกัดความยาว id (ใช้เป็นชื่อไฟล์รูปด้วย) ตัดที่ขีดคั่นคำ
  let id = slug(title);
  if (id.length > 60) id = id.slice(0, 61).replace(/-[^-]*$/, '');
  if (!id) throw new Error(`สร้าง id ไม่ได้: ${title}`);
  if (idToTitle.has(id)) throw new Error(`id ชนกัน: "${title}" กับ "${idToTitle.get(id)}"`);
  titleToId.set(title, id);
  idToTitle.set(id, title);
  return id;
};

// รูปโปสเตอร์: วางไฟล์ไว้ที่ images/<anime-id>.(webp|jpg|jpeg|png|avif)
const IMAGE_EXT = ['webp', 'jpg', 'jpeg', 'png', 'avif'];
const images = new Map();
if (existsSync(join(ROOT, 'images'))) {
  for (const f of readdirSync(join(ROOT, 'images'))) {
    const m = f.match(/^(.+)\.([a-z0-9]+)$/i);
    if (m && IMAGE_EXT.includes(m[2].toLowerCase())) images.set(m[1], `images/${f}`);
  }
}
const option = (title) => {
  const id = animeId(title);
  return images.has(id) ? { id, title, image: images.get(id) } : { id, title };
};

const out = {
  pollId: POLL.id,
  title: POLL.title,
  closesAt: POLL.closesAt,
  categories: categories.map((c) => {
    if (c.titles.length !== c.declared) {
      console.warn(`! ${c.name}: ระบุ ${c.declared} เรื่อง แต่พบ ${c.titles.length}`);
    }
    const fix = FIXES[c.name] ?? {};
    let titles = c.titles
      .filter((t) => !(fix.remove ?? []).includes(t))
      .map((t) => fix.rename?.[t] ?? t);
    const seen = new Set();
    titles = titles.filter((t) => (seen.has(t) ? (console.warn(`! ${c.name}: ซ้ำ ${t}`), false) : seen.add(t)));
    return {
      id: slug(c.name),
      name: c.name,
      maxChoices: MAX_CHOICES_OVERRIDE[c.name] ?? POLL.maxChoicesPerCategory,
      options: titles.map(option),
    };
  }),
};

mkdirSync(join(ROOT, 'data'), { recursive: true });
writeFileSync(join(ROOT, 'data/poll.json'), JSON.stringify(out, null, 2) + '\n');

// ---- seed.sql ----
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sql = [];
sql.push('-- สร้างจาก scripts/build-data.mjs อย่าแก้ไฟล์นี้ด้วยมือ');
sql.push('-- รันหลัง schema.sql ได้ซ้ำหลายครั้ง (จะอัปเดตรายชื่อให้ตรงกับ poll.json)');
sql.push('begin;');
sql.push(
  `insert into public.polls (id, title) values (${q(out.pollId)}, ${q(out.title)})\n  on conflict (id) do update set title = excluded.title;`,
);
sql.push(`delete from public.poll_categories where poll_id = ${q(out.pollId)};`);
out.categories.forEach((c, ci) => {
  sql.push(
    `insert into public.poll_categories (poll_id, category_id, name, max_choices, sort_order) values (${q(out.pollId)}, ${q(c.id)}, ${q(c.name)}, ${c.maxChoices}, ${ci});`,
  );
  sql.push(
    'insert into public.poll_options (poll_id, category_id, anime_id, title, sort_order) values\n' +
      c.options.map((o, oi) => `  (${q(out.pollId)}, ${q(c.id)}, ${q(o.id)}, ${q(o.title)}, ${oi})`).join(',\n') +
      ';',
  );
});
sql.push('commit;');
mkdirSync(join(ROOT, 'supabase'), { recursive: true });
writeFileSync(join(ROOT, 'supabase/seed.sql'), sql.join('\n') + '\n');

const total = out.categories.reduce((n, c) => n + c.options.length, 0);
console.log(`OK: ${out.categories.length} หมวด, ${total} ตัวเลือก, ${titleToId.size} เรื่องไม่ซ้ำ`);
const missing = [...titleToId.values()].filter((id) => !images.has(id));
const unused = [...images.keys()].filter((id) => !idToTitle.has(id));
console.log(`รูป: มี ${titleToId.size - missing.length}/${titleToId.size} เรื่อง`);
if (unused.length) console.warn(`! ไฟล์รูปที่ไม่ตรงกับเรื่องใด: ${unused.join(', ')}`);
if (process.argv.includes('--missing-images')) for (const id of missing) console.log(`  images/${id}.webp  ← ${idToTitle.get(id)}`);
for (const c of out.categories) console.log(`  ${c.name} (${c.options.length}) เลือกได้ ${c.maxChoices}`);
