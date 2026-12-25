-- Halfplate: submissions database with owner approval.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create extension if not exists pgcrypto;

-- Places people send in. Everything starts as 'pending' and only 'approved' rows are public.
create table if not exists public.submissions (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  status       text not null default 'pending' check (status in ('pending','approved','rejected')),
  name         text not null check (char_length(name) between 2 and 120),
  suburb       text not null check (char_length(suburb) between 2 and 80),
  street       text check (char_length(street) <= 160),
  cuisine      text check (char_length(cuisine) <= 60),
  offers       text[] not null default '{}',
  dish         text check (char_length(dish) <= 160),
  price        numeric check (price >= 0 and price < 1000),
  when_text    text check (char_length(when_text) <= 80),
  notes        text check (char_length(notes) <= 1000),
  tip          text check (char_length(tip) <= 400),
  lat          double precision,
  lng          double precision,
  update_of    text check (char_length(update_of) <= 120),  -- set when it's an edit to an existing listing
  approved_at  timestamptz
);

-- Who can approve. Add your own user id here after creating your login (see SETUP.md).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.submissions enable row level security;
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Anyone can send a place in, but only as 'pending' and without the fields you control.
drop policy if exists "anyone can submit" on public.submissions;
create policy "anyone can submit" on public.submissions
  for insert to anon, authenticated
  with check (status = 'pending' and approved_at is null and tip is null and lat is null and lng is null);

-- The public site can only read approved places.
drop policy if exists "public reads approved" on public.submissions;
create policy "public reads approved" on public.submissions
  for select to anon, authenticated
  using (status = 'approved');

-- Admins can read, edit, approve, reject and delete everything.
drop policy if exists "admins read all" on public.submissions;
create policy "admins read all" on public.submissions
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update" on public.submissions;
create policy "admins update" on public.submissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete" on public.submissions;
create policy "admins delete" on public.submissions
  for delete to authenticated using (public.is_admin());

-- A signed-in user can check whether they are an admin.
drop policy if exists "see own admin row" on public.admins;
create policy "see own admin row" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- Table permissions. Newer Supabase projects don't grant these automatically.
-- The row rules above still decide WHICH rows each person can see or change.
grant usage on schema public to anon, authenticated;
grant select, insert on public.submissions to anon;
grant select, insert, update, delete on public.submissions to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
