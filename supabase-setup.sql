create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  attendance text not null,
  party text,
  guests text,
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;
grant usage on schema public to anon, authenticated;
grant select, insert on public.rsvps to anon, authenticated;
grant select, insert on public.wishes to anon, authenticated;

drop policy if exists "public can insert rsvps" on public.rsvps;
create policy "public can insert rsvps" on public.rsvps for insert to anon, authenticated with check (true);
drop policy if exists "public can read rsvps" on public.rsvps;
create policy "public can read rsvps" on public.rsvps for select to anon, authenticated using (true);
drop policy if exists "public can insert wishes" on public.wishes;
create policy "public can insert wishes" on public.wishes for insert to anon, authenticated with check (true);
drop policy if exists "public can read wishes" on public.wishes;
create policy "public can read wishes" on public.wishes for select to anon, authenticated using (true);
