-- ResQNet: real-time alerts (run in Supabase SQL Editor)
-- Enable Realtime: Dashboard → Database → Replication → enable `alerts` for supabase_realtime

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  severity text not null,
  location_name text not null,
  lat double precision,
  lng double precision,
  message text not null,
  created_at timestamptz not null default now(),
  status text not null default 'active',
  updated_at timestamptz not null default now()
);

create index if not exists alerts_status_created_idx on public.alerts (status, created_at desc);

create or replace function public.alerts_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists alerts_set_updated_at on public.alerts;
create trigger alerts_set_updated_at
  before update on public.alerts
  for each row
  execute procedure public.alerts_set_updated_at();

alter table public.alerts enable row level security;

-- Hackathon / demo: adjust for production (service role or authenticated policies)
drop policy if exists "Allow anon read alerts" on public.alerts;
create policy "Allow anon read alerts"
  on public.alerts for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert alerts" on public.alerts;
create policy "Allow anon insert alerts"
  on public.alerts for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update alerts" on public.alerts;
create policy "Allow anon update alerts"
  on public.alerts for update
  to anon, authenticated
  using (true)
  with check (true);

