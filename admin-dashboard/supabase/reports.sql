-- ResQNet community reports (run in Supabase SQL Editor)

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  incident_type text not null,
  description text not null,
  severity text not null,
  lat double precision,
  lng double precision,
  address text,
  photo_url text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  verified boolean not null default false
);

create index if not exists reports_status_created_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;

drop policy if exists "reports_select" on public.reports;
drop policy if exists "reports_insert" on public.reports;
drop policy if exists "reports_update" on public.reports;

create policy "reports_select"
  on public.reports for select
  to anon, authenticated
  using (true);

create policy "reports_insert"
  on public.reports for insert
  to anon, authenticated
  with check (true);

create policy "reports_update"
  on public.reports for update
  to anon, authenticated
  using (true)
  with check (true);

-- Optional: Storage bucket "report-photos" (Dashboard → Storage → New bucket, public)
-- Policies for anon upload can be added there for photo_url uploads.

-- Optional realtime (if not already added):
-- alter publication supabase_realtime add table public.reports;
