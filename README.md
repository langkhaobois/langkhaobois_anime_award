# หลังเขาท้ายปี — เว็บโหวตอนิเมะ

เว็บ static (ไม่ต้อง build) โฮสต์บน GitHub Pages และเก็บผลโหวตใน Supabase

| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` + `assets/vote.js` | หน้าโหวต |
| `admin.html` + `assets/admin.js` | หน้าแอดมิน: ยอดรวมแต่ละหมวด และ export CSV |
| `assets/config.js` | URL และ anon key ของ Supabase |
| `data/poll.json` | หมวดและรายชื่ออนิเมะ (สร้างจาก txt) |
| `scripts/build-data.mjs` | แปลง txt เป็น `poll.json` และ `supabase/seed.sql` |
| `supabase/schema.sql` | ตาราง, RLS และการตรวจบัตรโหวต |
| `supabase/seed.sql` | รายชื่อหมวด/อนิเมะสำหรับฐานข้อมูล (ไฟล์ที่สร้างอัตโนมัติ) |

## 1. ตั้งค่า Supabase

1. สร้างโปรเจกต์ที่ [supabase.com](https://supabase.com) (แพ็กเกจ Free)
2. ไปที่ **SQL Editor** แล้วรันเนื้อหาใน `supabase/schema.sql` จากนั้นรัน `supabase/seed.sql`
3. สร้างบัญชีแอดมิน: **Authentication → Users → Add user → Create new user** ใส่อีเมลและรหัสผ่าน (ติ๊ก Auto Confirm)
4. ให้สิทธิ์แอดมินกับบัญชีนั้นใน SQL Editor:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'อีเมลแอดมิน';
   ```
5. ไปที่ **Project Settings → API** คัดลอก Project URL และ `anon` `public` key มาใส่ใน `assets/config.js`
   (anon key เปิดเผยได้ เพราะสิทธิ์ถูกจำกัดด้วย RLS **ห้ามใส่ `service_role` key ในไฟล์นี้เด็ดขาด**)

## 2. ขึ้น GitHub Pages

1. push ทั้งโฟลเดอร์นี้ขึ้น GitHub repo
2. ไปที่ **Settings → Pages → Build and deployment** ตั้ง Source เป็น *Deploy from a branch* เลือก branch `main` และโฟลเดอร์ `/ (root)`
3. หน้าโหวตจะอยู่ที่ `https://<user>.github.io/<repo>/` และหน้าแอดมินที่ `.../admin.html`

## ทดสอบในเครื่อง

```sh
npx serve .        # หรือ python -m http.server
```
แล้วเปิด http://localhost:3000 (เปิดไฟล์ตรงๆ แบบ `file://` ไม่ได้ เพราะเบราว์เซอร์ไม่ยอมให้ module กับ fetch ทำงาน)

## แก้รายชื่ออนิเมะ

1. แก้ไฟล์ `หลังเขาท้ายปี.txt` (หัวหมวดลงท้ายด้วย `(จำนวน)` ตามด้วยชื่อเรื่องบรรทัดละเรื่อง)
2. `node scripts/build-data.mjs`
3. รัน `supabase/seed.sql` ใหม่ใน SQL Editor (รันซ้ำได้ และไม่กระทบบัตรที่ส่งมาแล้ว)
4. commit `data/poll.json` แล้ว push

จำนวนเรื่องที่เลือกได้ต่อหมวด (ตอนนี้คือ 2) ตั้งไว้ที่ `POLL.maxChoicesPerCategory` ใน `scripts/build-data.mjs`
ถ้าอยากให้บางหมวดเลือกได้ต่างจากหมวดอื่น ให้ตั้งที่ `MAX_CHOICES_OVERRIDE`
ถ้าเปลี่ยน id ของหมวดหรือเรื่อง (คือชื่อในรูป slug) หลังเปิดโหวตแล้ว บัตรที่ส่งมาก่อนหน้าจะไม่ถูกนับในยอดรวม

## ใส่รูปโปสเตอร์

รูปต้นฉบับอยู่ใน `image/<หมวด>/<ชื่อเรื่อง>.jpg` (ไม่ต้องใส่ `:` `/` `?` ในชื่อไฟล์ และจะอยู่โฟลเดอร์หมวดไหนก็ได้)

```sh
npm install          # ครั้งแรกครั้งเดียว (ติดตั้ง sharp)
npm run build        # = แปลงรูป + สร้าง poll.json ใหม่
```

- `scripts/build-images.mjs` จับคู่ชื่อไฟล์กับชื่อเรื่องใน `poll.json` แล้วแปลงเป็น `images/<anime-id>.webp`
  ขนาด 360×508 (สัดส่วน 17:24 เท่ากับช่องรูปในการ์ด) ไฟล์ที่ไม่ได้เปลี่ยนจะข้ามไป (ใช้ `--force` เพื่อแปลงใหม่ทั้งหมด)
- ชื่อไฟล์ที่ถูกตัดสั้น หรือสะกดต่างเล็กน้อย จะยังจับคู่ให้และแสดงรายการไว้ให้ตรวจ ส่วนไฟล์ที่จับคู่ไม่ได้ และเรื่องที่ยังไม่มีรูป จะแสดงรายชื่อไว้ท้ายผลลัพธ์
- เรื่องที่อยู่หลายหมวดใช้รูปเดียวกันทุกหมวด
- โฟลเดอร์ `image/` อยู่ใน `.gitignore` จึงไม่ถูกขึ้นเว็บ ที่ต้อง commit คือ `images/` กับ `data/poll.json`

เรื่องที่ยังไม่มีรูปจะแสดงเป็นสีพื้นกับตัวอักษรย่อของชื่อเรื่องแทน

## เปิด/ปิดรับโหวต

**หมดเวลาอัตโนมัติ:** ตั้งไว้ที่ `POLL.closesAt` ใน `scripts/build-data.mjs` (ตอนนี้ `2026-12-25T00:00:00+07:00` = 24 ธ.ค. 23:59 น. เวลาไทย)
แก้แล้วรัน `node scripts/build-data.mjs` แล้ว push หน้าเว็บจะนับถอยหลัง และเมื่อหมดเวลาจะกดส่งไม่ได้
(ใช้นาฬิกาของเครื่องผู้โหวต ฐานข้อมูลไม่ได้ตรวจเวลา ถ้าต้องการปิดแบบเด็ดขาดให้ใช้คำสั่งด้านล่างหลังหมดเวลา)


```sql
update public.polls set is_open = false where id = 'langkhao-2026';  -- ปิด
update public.polls set is_open = true  where id = 'langkhao-2026';  -- เปิด
```
เมื่อปิดแล้ว หน้าโหวตจะขึ้นข้อความว่าปิดรับโหวต และฐานข้อมูลจะปฏิเสธบัตรใหม่

## ความปลอดภัยและการกันโหวตซ้ำ

- คนทั่วไป **insert ได้อย่างเดียว** และส่งได้เฉพาะคอลัมน์ `poll_id, selections, client_id, user_agent`
  อ่าน แก้ หรือลบไม่ได้
- ทริกเกอร์ `validate_ballot` ตรวจทุกบัตร: หมวดและเรื่องต้องมีอยู่จริง, ต้องไม่เกินจำนวนที่กำหนด, ต้องไม่ซ้ำ และโพลต้องเปิดอยู่
- อ่านบัตรและยอดรวมได้เฉพาะบัญชีที่อยู่ในตาราง `admins`
- กันโหวตซ้ำเบื้องต้นด้วย localStorage ซึ่ง **เลี่ยงได้ง่าย** (ใช้โหมดไม่ระบุตัวตน, ล้างข้อมูลเบราว์เซอร์ หรือเปลี่ยนเครื่อง)
  ทุกบัตรจึงเก็บ `client_id` ไว้ด้วย ถ้าเจอ `client_id` ซ้ำใน CSV บัตรทั้งหมด แปลว่าเครื่องเดียวกันส่งมากกว่าหนึ่งครั้ง (เช่นลบ localStorage แค่บางคีย์)

## เพิ่ม Sign in with Google ภายหลัง

ตารางรองรับไว้แล้ว:
- `ballots.user_id` มีค่าเริ่มต้นเป็น `auth.uid()` ถ้าผู้โหวตล็อกอินอยู่ ระบบจะเติมให้เอง และ client ส่งค่าปลอมเข้ามาไม่ได้
- มี unique index `(poll_id, user_id)` ทำให้หนึ่งบัญชีโหวตได้ครั้งเดียว (ไม่นับบัตรที่ไม่ได้ล็อกอิน)

สิ่งที่ต้องทำเพิ่มตอนเปิดใช้:
1. เปิด Google provider ใน **Authentication → Providers** และตั้ง redirect URL เป็นโดเมน GitHub Pages
2. ใน `vote.js` เปลี่ยนจาก `fetch` ตรงๆ มาใช้ supabase-js (เหมือน `admin.js`) แล้วเพิ่มปุ่ม `signInWithOAuth({ provider: 'google' })`
   เมื่อส่งบัตรด้วย session ของผู้ใช้ `user_id` จะถูกเติมให้เอง
3. ถ้าต้องการบังคับให้ล็อกอินก่อนโหวต ให้แก้ policy `anyone can insert ballot` เป็น `to authenticated with check (user_id = auth.uid())`
