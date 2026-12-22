-- Daily Badminton: accounts, private groups and shared scores.
-- Run once in Supabase: SQL Editor > New query > paste > Run. Running it again is safe.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 18),
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 30),
  code text not null unique,
  owner uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists members_user on public.members (user_id);
create table if not exists public.players (
  group_id uuid not null references public.groups (id) on delete cascade,
  id text not null check (char_length(id) <= 40),
  data jsonb not null check (pg_column_size(data) < 2000),
  updated_at timestamptz not null default now(),
  primary key (group_id, id)
);
create table if not exists public.matches (
  group_id uuid not null references public.groups (id) on delete cascade,
  id text not null check (char_length(id) <= 40),
  data jsonb not null check (pg_column_size(data) < 8000),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (group_id, id)
);
create index if not exists matches_updated on public.matches (group_id, updated_at, id);
create table if not exists public.live (
  group_id uuid primary key references public.groups (id) on delete cascade,
  data jsonb check (data is null or pg_column_size(data) < 8000),
  updated_at timestamptz not null default now()
);
-- Each group sets its own place, days and times.
alter table public.groups add column if not exists settings jsonb check (settings is null or pg_column_size(settings) < 1000);
-- Who is coming on a day, and when they arrived.
create table if not exists public.attendance (
  group_id uuid not null references public.groups (id) on delete cascade,
  day date not null,
  player_id text not null check (char_length(player_id) <= 40),
  coming boolean,
  here_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (group_id, day, player_id)
);
-- Shared costs and tournaments.
create table if not exists public.extras (
  group_id uuid not null references public.groups (id) on delete cascade,
  id text not null check (char_length(id) <= 40),
  data jsonb not null check (pg_column_size(data) < 6000),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (group_id, id)
);
-- "We need a player": seen by everyone with an account who picks the same city. No contact details.
create table if not exists public.needs (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  group_name text not null,
  city text not null check (char_length(city) between 2 and 40),
  place text not null default '' check (char_length(place) <= 40),
  starts_at timestamptz not null,
  day date not null,
  spots int not null check (spots between 1 and 6),
  closed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists needs_city on public.needs (city, starts_at);
create index if not exists needs_group on public.needs (group_id);
create table if not exists public.replies (
  need_id uuid not null references public.needs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  status text not null default 'asked' check (status in ('asked', 'yes', 'no', 'left')),
  created_at timestamptz not null default now(),
  primary key (need_id, user_id)
);
create index if not exists replies_user on public.replies (user_id);
create table if not exists public.reports (
  need_id uuid not null references public.needs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (need_id, user_id)
);
create index if not exists reports_user on public.reports (user_id);
-- People who may see the user counts in the app. Only you can add rows, here in Supabase.
create table if not exists public.app_admins (user_id uuid primary key references auth.users (id) on delete cascade);

create or replace function public.stamp() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['players', 'matches', 'live', 'attendance', 'extras'] loop
    execute format('drop trigger if exists stamp on public.%I', t);
    execute format('create trigger stamp before insert or update on public.%I for each row execute function public.stamp()', t);
  end loop; end $$;

-- A profile is made for every new account.
create or replace function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), 'Player'), 18)) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_new_user on auth.users;
create trigger on_new_user after insert on auth.users for each row execute function public.new_user();

create or replace function public.is_member(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where group_id = g and user_id = auth.uid()) $$;

-- Row level security: a person reaches only the groups they belong to.
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.live enable row level security;
alter table public.attendance enable row level security;
alter table public.extras enable row level security;
alter table public.needs enable row level security;
alter table public.replies enable row level security;
alter table public.reports enable row level security;
alter table public.app_admins enable row level security;

revoke all on public.profiles, public.groups, public.members, public.players, public.matches, public.live, public.attendance, public.extras, public.needs, public.replies, public.reports, public.app_admins from anon, authenticated;
grant select on public.profiles, public.groups, public.members to authenticated;
grant update (name, last_seen) on public.profiles to authenticated;
grant update (name, settings) on public.groups to authenticated;
grant select, insert, update on public.players, public.matches, public.live, public.attendance, public.extras to authenticated;
grant select on public.needs, public.replies to authenticated;

do $$ declare t text; begin
  drop policy if exists own on public.profiles;
  create policy own on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
  drop policy if exists mine on public.groups;
  create policy mine on public.groups for select to authenticated using (public.is_member(id));
  drop policy if exists edit on public.groups;
  create policy edit on public.groups for update to authenticated using (public.is_member(id)) with check (public.is_member(id));
  drop policy if exists mine on public.members;
  create policy mine on public.members for select to authenticated using (public.is_member(group_id));
  foreach t in array array['players', 'matches', 'live', 'attendance', 'extras'] loop
    execute format('drop policy if exists mine on public.%I', t);
    execute format('create policy mine on public.%I for all to authenticated using (public.is_member(group_id)) with check (public.is_member(group_id))', t);
  end loop; end $$;

create or replace function public.need_group(n uuid) returns uuid language sql stable security definer set search_path = '' as $$ select group_id from public.needs where id = n $$;
create or replace function public.need_hidden(n uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.reports where need_id = n) >= 3 or exists (select 1 from public.reports where need_id = n and user_id = auth.uid()) $$;
drop policy if exists look on public.needs;
create policy look on public.needs for select to authenticated using (public.is_member(group_id) or (not closed and starts_at > now() and not public.need_hidden(id)) or exists (select 1 from public.replies r where r.need_id = id and r.user_id = (select auth.uid())));
drop policy if exists look on public.replies;
create policy look on public.replies for select to authenticated using (user_id = (select auth.uid()) or public.is_member(public.need_group(need_id)));

create or replace function public.post_need(g uuid, in_city text, at timestamptz, on_day date, how_many int) returns uuid language plpgsql security definer set search_path = '' as $$
declare n uuid; x public.groups;
begin
  if not public.is_member(g) then raise exception 'Log in first'; end if;
  if at < now() or at > now() + interval '8 days' then raise exception 'You already missed this time'; end if;
  select * into x from public.groups where id = g;
  if (select count(*) from public.needs where group_id = g and created_at > now() - interval '1 day') >= 10 then raise exception 'You already asked many times today'; end if;
  update public.needs set closed = true where group_id = g and not closed;
  insert into public.needs (group_id, group_name, city, place, starts_at, day, spots) values (g, x.name, lower(trim(in_city)), left(coalesce(x.settings ->> 'place', ''), 40), at, on_day, how_many) returning id into n;
  return n;
end $$;
create or replace function public.close_need(n uuid) returns void language sql security definer set search_path = '' as $$
  update public.needs set closed = true where id = n and public.is_member(group_id) $$;
create or replace function public.answer_need(n uuid, come boolean) returns void language plpgsql security definer set search_path = '' as $$
declare x public.needs;
begin
  select * into x from public.needs where id = n;
  if x.id is null or auth.uid() is null then raise exception 'No group is asking any more'; end if;
  if not come then update public.replies set status = 'left' where need_id = n and user_id = auth.uid(); return; end if;
  if x.closed or x.starts_at < now() or public.need_hidden(n) then raise exception 'No group is asking any more'; end if;
  if public.is_member(x.group_id) then raise exception 'You already belong to this group'; end if;
  insert into public.replies (need_id, user_id, name) select n, id, name from public.profiles where id = auth.uid()
    on conflict (need_id, user_id) do update set status = 'asked' where public.replies.status = 'left';
end $$;
create or replace function public.decide_reply(n uuid, who uuid, yes boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_member(public.need_group(n)) then raise exception 'Log in first'; end if;
  update public.replies set status = case when yes then 'yes' else 'no' end where need_id = n and user_id = who and status <> 'left';
  if (select count(*) from public.replies where need_id = n and status = 'yes') >= (select spots from public.needs where id = n) then update public.needs set closed = true where id = n; end if;
end $$;
create or replace function public.report_need(n uuid) returns void language sql security definer set search_path = '' as $$
  insert into public.reports (need_id, user_id) select n, auth.uid() where auth.uid() is not null on conflict do nothing $$;

create or replace function public.create_group(group_name text) returns public.groups language plpgsql security definer set search_path = '' as $$
declare g public.groups; c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  if (select count(*) from public.groups where owner = auth.uid()) >= 20 then raise exception 'You already have 20 groups'; end if;
  loop
    c := ''; for i in 0..7 loop c := c || substr(abc, 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 31, 1); end loop;
    begin insert into public.groups (name, code, owner) values (trim(group_name), c, auth.uid()) returning * into g; exit;
    exception when unique_violation then null; end;
  end loop;
  insert into public.members (group_id, user_id) values (g.id, auth.uid());
  return g;
end $$;

create or replace function public.join_group(invite text) returns public.groups language plpgsql security definer set search_path = '' as $$
declare g public.groups;
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  select * into g from public.groups where code = upper(regexp_replace(invite, '[^A-Za-z0-9]', '', 'g'));
  if g.id is null then perform pg_sleep(0.5); raise exception 'No group has this code'; end if;
  insert into public.members (group_id, user_id) values (g.id, auth.uid()) on conflict do nothing;
  return g;
end $$;

create or replace function public.leave_group(g uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.members where group_id = g and user_id = auth.uid() $$;

-- Removes the account and login. Matches stay with the group, under the player's name there.
create or replace function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid() $$;

create or replace function public.app_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.app_admins where user_id = auth.uid()) then return null; end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'new7', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'active7', (select count(*) from public.profiles where last_seen > now() - interval '7 days'),
    'groups', (select count(*) from public.groups),
    'matches', (select count(*) from public.matches where not deleted));
end $$;

revoke execute on function public.stamp(), public.new_user(), public.is_member(uuid), public.create_group(text), public.join_group(text), public.leave_group(uuid), public.delete_account(), public.app_stats(), public.need_group(uuid), public.need_hidden(uuid), public.post_need(uuid, text, timestamptz, date, int), public.close_need(uuid), public.answer_need(uuid, boolean), public.decide_reply(uuid, uuid, boolean), public.report_need(uuid) from public, anon, authenticated;
grant execute on function public.is_member(uuid), public.create_group(text), public.join_group(text), public.leave_group(uuid), public.delete_account(), public.app_stats(), public.need_group(uuid), public.need_hidden(uuid), public.post_need(uuid, text, timestamptz, date, int), public.close_need(uuid), public.answer_need(uuid, boolean), public.decide_reply(uuid, uuid, boolean), public.report_need(uuid) to authenticated;

-- Live updates to every phone in the group.
do $$ declare t text; begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['players', 'matches', 'live', 'attendance', 'extras'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t); end if;
    end loop; end if; end $$;
