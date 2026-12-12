// แปลงรูปต้นฉบับใน image/ (แยกโฟลเดอร์ตามหมวด และตั้งชื่อไฟล์ตามชื่อเรื่อง)
// เป็น images/<anime-id>.webp ขนาดเล็ก สำหรับใช้บนเว็บ
// ใช้: node scripts/build-images.mjs   (แล้วตามด้วย node scripts/build-data.mjs)
//
// จับคู่ชื่อไฟล์กับชื่อเรื่องแบบไม่สนตัวพิมพ์เล็ก/ใหญ่และเครื่องหมาย (: / ? ! " ฯลฯ)
// ชื่อไฟล์ที่ถูกตัดสั้นจะจับคู่จากต้นชื่อ ส่วนชื่อที่สะกดต่างเล็กน้อยจะจับคู่ให้และแจ้งเตือนไว้

import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'image');
const OUT = join(ROOT, 'images');
const WIDTH = 360;          // การ์ดกว้างสุดราว 220px → พอสำหรับจอ 1.5–2x
const HEIGHT = 508;         // สัดส่วน 17:24 ตรงกับ .poster ใน style.css
const QUALITY = 78;
const FORCE = process.argv.includes('--force');

const poll = JSON.parse(readFileSync(join(ROOT, 'data/poll.json'), 'utf8'));
const norm = (s) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/∞/g, 'inf').replace(/[^a-z0-9]/g, '');

const titles = new Map(); // id -> title
for (const c of poll.categories) for (const o of c.options) titles.set(o.id, o.title);
const byNorm = new Map([...titles].map(([id, t]) => [norm(t), id]));

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function match(file) {
  const key = norm(basename(file, extname(file)));
  if (byNorm.has(key)) return { id: byNorm.get(key) };
  const prefix = [...byNorm].filter(([n]) => key.length >= 15 && n.startsWith(key));
  if (prefix.length === 1) return { id: prefix[0][1], note: 'ชื่อไฟล์ถูกตัดสั้น' };
  let best = null;
  for (const [n, id] of byNorm) {
    const dist = lev(key, n);
    if (!best || dist < best.dist) best = { id, dist };
  }
  if (best && best.dist <= 3) return { id: best.id, note: `สะกดต่าง (${best.dist} ตัวอักษร)` };
  return null;
}

if (!existsSync(SRC)) {
  console.error('ไม่พบโฟลเดอร์ image/');
  process.exit(1);
}
const files = readdirSync(SRC, { recursive: true })
  .map(String)
  .filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f))
  .sort();

const chosen = new Map(); // id -> source path
const unmatched = [];
const fuzzy = [];
for (const f of files) {
  const m = match(f);
  if (!m) { unmatched.push(f); continue; }
  if (m.note) fuzzy.push(`  ${f}  →  ${titles.get(m.id)}  (${m.note})`);
  if (!chosen.has(m.id)) chosen.set(m.id, join(SRC, f));
}

mkdirSync(OUT, { recursive: true });
let made = 0, skipped = 0, inBytes = 0, outBytes = 0;
for (const [id, src] of chosen) {
  const dest = join(OUT, `${id}.webp`);
  if (!FORCE && existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs) { skipped++; continue; }
  await sharp(src)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(dest);
  inBytes += statSync(src).size;
  outBytes += statSync(dest).size;
  made++;
}

// โลโก้คอมมูนิตี้: logo.png → ไฟล์สำหรับหัวเว็บ, favicon และไอคอนหน้าจอโฮมมือถือ
const LOGO = join(ROOT, 'logo.png');
if (existsSync(LOGO)) {
  const A = join(ROOT, 'assets');
  await sharp(LOGO).resize(256, 256).webp({ quality: 85 }).toFile(join(A, 'logo.webp'));
  await sharp(LOGO).resize(64, 64).png().toFile(join(A, 'favicon.png'));
  await sharp(LOGO).resize(180, 180).png().toFile(join(A, 'apple-touch-icon.png'));
  await sharp(LOGO).resize(600, 600).jpeg({ quality: 85 }).toFile(join(A, 'og.jpg'));
  console.log('โลโก้: assets/logo.webp, favicon.png, apple-touch-icon.png, og.jpg');
}

const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(`รูปต้นฉบับ ${files.length} ไฟล์ → ${chosen.size}/${titles.size} เรื่อง`);
console.log(`แปลงใหม่ ${made} ไฟล์${made ? ` (${kb(inBytes)} → ${kb(outBytes)})` : ''}, ข้าม ${skipped} ไฟล์ที่ไม่ได้เปลี่ยน`);
if (fuzzy.length) console.log('จับคู่แบบใกล้เคียง (ตรวจว่าถูกเรื่อง):\n' + fuzzy.join('\n'));
if (unmatched.length) console.log('! จับคู่ไม่ได้:\n' + unmatched.map((f) => `  ${f}`).join('\n'));
const missing = [...titles].filter(([id]) => !chosen.has(id));
if (missing.length) console.log('! ยังไม่มีรูป:\n' + missing.map(([, t]) => `  ${t}`).join('\n'));
