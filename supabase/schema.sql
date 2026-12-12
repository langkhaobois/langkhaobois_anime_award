-- =====================================================================
-- Anime Vote — Supabase schema
-- รันใน Supabase Dashboard > SQL Editor ครั้งเดียว แล้วตามด้วย seed.sql
-- =====================================================================

-- ---------- ตารางข้อมูลโพล (สาธารณะ อ่านได้อย่างเดียว) ----------
create table if not exists public.polls (
  id          text primary key,
  title       text not null,
  is_open     boolean not null default true,   -- ปิดรับโหวต: update polls set is_open = false
  created_at  timestamptz not null default now()
);

create table if not exists public.poll_categories (
  poll_id      text not null references public.polls(id) on delete cascade,
  category_id  text not null,
  name         text not null,
  max_choices  int  not null check (max_choices > 0),
  sort_order   int  not null default 0,
  primary key (poll_id, category_id)
);

create table if not exists public.poll_options (
  poll_id      text not null,
  category_id  text not null,
  anime_id     text not null,
  title        text not null,
  sort_order   int  not null default 0,
  primary key (poll_id, category_id, anime_id),
  foreign key (poll_id, category_id)
    references public.poll_categories(poll_id, category_id) on delete cascade
);

-- ---------- แอดมิน ----------
create table if not exists public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- บัตรโหวต ----------
-- หนึ่งแถว = หนึ่งบัตร; selections = {"<category_id>": ["<anime_id>", ...], ...}
create table if not exists public.ballots (
  id          uuid primary key default gen_random_uuid(),
  poll_id     text not null references public.polls(id),
  selections  jsonb not null,
  -- เผื่อ Sign in with Google: ตอนนี้เป็น null เสมอ
  -- เมื่อผู้ใช้ล็อกอินจะเติม auth.uid() ให้อัตโนมัติ (client ส่งค่านี้เองไม่ได้)
  user_id     uuid default auth.uid() references auth.users(id) on delete set null,
  client_id   uuid,         -- id สุ่มที่เก็บใน localStorage ใช้ตรวจโหวตซ้ำย้อนหลัง
  user_agent  text,
  created_at  timestamptz not null default now()
);

-- เมื่อเปิดล็อกอินแล้ว: หนึ่งบัญชีโหวตได้ครั้งเดียวต่อโพล
create unique index if not exists ballots_one_per_user
  on public.ballots (poll_id, user_id) where user_id is not null;
create index if not exists ballots_poll_created on public.ballots (poll_id, created_at);
create index if not exists ballots_client on public.ballots (poll_id, client_id);

-- ---------- ตรวจความถูกต้องของบัตรก่อนบันทึก ----------
create or replace function public.validate_ballot()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  cat    record;
  v_max  int;
  v_len  int;
begin
  if not exists (select 1 from public.polls p where p.id = new.poll_id and p.is_open) then
    raise exception 'poll_closed';
  end if;

  if jsonb_typeof(new.selections) is distinct from 'object' or new.selections = '{}'::jsonb then
    raise exception 'empty_ballot';
  end if;

  for cat in select key, value from jsonb_each(new.selections) loop
    select c.max_choices into v_max
      from public.poll_categories c
     where c.poll_id = new.poll_id and c.category_id = cat.key;
    if v_max is null then
      raise exception 'invalid_category: %', cat.key;
    end if;

    if jsonb_typeof(cat.value) <> 'array' then
      raise exception 'invalid_selection: %', cat.key;
    end if;
    v_len := jsonb_array_length(cat.value);
    if v_len < 1 or v_len > v_max then
      raise exception 'too_many_choices: %', cat.key;
    end if;

    if exists (
      select 1 from jsonb_array_elements(cat.value) e
       where jsonb_typeof(e) <> 'string'
          or not exists (
               select 1 from public.poll_options o
                where o.poll_id = new.poll_id
                  and o.category_id = cat.key
                  and o.anime_id = (e #>> '{}'))
    ) then
      raise exception 'invalid_option: %', cat.key;
    end if;

    if (select count(distinct t.x) from jsonb_array_elements_text(cat.value) as t(x)) <> v_len then
      raise exception 'duplicate_option: %', cat.key;
    end if;
  end loop;

  new.created_at := now();
  new.user_agent := left(new.user_agent, 300);
  return new;
end;
$$;

drop trigger if exists ballots_validate on public.ballots;
create trigger ballots_validate
  before insert on public.ballots
  for each row execute function public.validate_ballot();

-- ---------- ยอดรวม (แอดมินเท่านั้น) ----------
-- security_invoker = RLS ของ ballots มีผล คนที่ไม่ใช่แอดมินจะเห็นยอดเป็น 0
create or replace view public.vote_tally
with (security_invoker = true) as
select
  o.poll_id,
  c.sort_order  as category_order,
  o.category_id,
  c.name        as category_name,
  o.sort_order  as option_order,
  o.anime_id,
  o.title,
  count(b.id)::int as votes
from public.poll_options o
join public.poll_categories c
  on c.poll_id = o.poll_id and c.category_id = o.category_id
left join public.ballots b
  on b.poll_id = o.poll_id and (b.selections -> o.category_id) ? o.anime_id
group by o.poll_id, c.sort_order, o.category_id, c.name, o.sort_order, o.anime_id, o.title;

-- จำนวนบัตรที่โหวตในแต่ละหมวด
create or replace view public.vote_category_summary
with (security_invoker = true) as
select
  c.poll_id,
  c.sort_order as category_order,
  c.category_id,
  c.name       as category_name,
  count(b.id)::int as ballots
from public.poll_categories c
left join public.ballots b
  on b.poll_id = c.poll_id and b.selections ? c.category_id
group by c.poll_id, c.sort_order, c.category_id, c.name;

-- ---------- Row Level Security ----------
alter table public.polls           enable row level security;
alter table public.poll_categories enable row level security;
alter table public.poll_options    enable row level security;
alter table public.admins          enable row level security;
alter table public.ballots         enable row level security;

drop policy if exists "polls readable"      on public.polls;
drop policy if exists "categories readable" on public.poll_categories;
drop policy if exists "options readable"    on public.poll_options;
create policy "polls readable"      on public.polls           for select to anon, authenticated using (true);
create policy "categories readable" on public.poll_categories for select to anon, authenticated using (true);
create policy "options readable"    on public.poll_options    for select to anon, authenticated using (true);

-- admins: ไม่มี policy = เข้าผ่าน API ไม่ได้ (ใช้ is_admin() แทน)

drop policy if exists "anyone can insert ballot" on public.ballots;
drop policy if exists "admins read ballots"      on public.ballots;
create policy "anyone can insert ballot" on public.ballots
  for insert to anon, authenticated
  with check (user_id is not distinct from auth.uid());
create policy "admins read ballots" on public.ballots
  for select to authenticated
  using (public.is_admin());
-- ไม่มี policy update/delete = ไม่มีใครแก้/ลบผ่าน API ได้

-- ---------- สิทธิ์ระดับตาราง/คอลัมน์ ----------
revoke all on public.polls, public.poll_categories, public.poll_options,
              public.admins, public.ballots,
              public.vote_tally, public.vote_category_summary
  from anon, authenticated;

grant select on public.polls, public.poll_categories, public.poll_options to anon, authenticated;

-- ส่งได้เฉพาะคอลัมน์เหล่านี้ (id, user_id, created_at ฝั่งเซิร์ฟเวอร์เป็นคนกำหนด)
grant insert (poll_id, selections, client_id, user_agent) on public.ballots to anon, authenticated;
grant select on public.ballots to authenticated;
grant select on public.vote_tally, public.vote_category_summary to authenticated;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
revoke execute on function public.validate_ballot() from public, anon, authenticated;
