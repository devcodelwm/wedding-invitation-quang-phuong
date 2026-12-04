create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  attendance text not null,
  party text,
  guests text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.rsvps add column if not exists message text;

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;
grant usage on schema public to anon, authenticated;
grant insert on public.rsvps to anon, authenticated;
grant insert on public.wishes to anon, authenticated;
grant select on public.rsvps to authenticated;
grant select on public.wishes to authenticated;

drop policy if exists "public can insert rsvps" on public.rsvps;
create policy "public can insert rsvps" on public.rsvps for insert to anon, authenticated with check (true);
drop policy if exists "public can read rsvps" on public.rsvps;
drop policy if exists "authenticated can read rsvps" on public.rsvps;
create policy "authenticated can read rsvps" on public.rsvps for select to authenticated using (true);
drop policy if exists "public can insert wishes" on public.wishes;
create policy "public can insert wishes" on public.wishes for insert to anon, authenticated with check (true);
drop policy if exists "public can read wishes" on public.wishes;
drop policy if exists "authenticated can read wishes" on public.wishes;
create policy "authenticated can read wishes" on public.wishes for select to authenticated using (true);
