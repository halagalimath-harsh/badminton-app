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
-- People who may see the user counts in the app. Only you can add rows, here in Supabase.
create table if not exists public.app_admins (user_id uuid primary key references auth.users (id) on delete cascade);

create or replace function public.stamp() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['players', 'matches', 'live', 'attendance'] loop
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
alter table public.app_admins enable row level security;

revoke all on public.profiles, public.groups, public.members, public.players, public.matches, public.live, public.attendance, public.app_admins from anon, authenticated;
grant select on public.profiles, public.groups, public.members to authenticated;
grant update (name, last_seen) on public.profiles to authenticated;
grant update (name, settings) on public.groups to authenticated;
grant select, insert, update on public.players, public.matches, public.live, public.attendance to authenticated;

do $$ declare t text; begin
  drop policy if exists own on public.profiles;
  create policy own on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
  drop policy if exists mine on public.groups;
  create policy mine on public.groups for select to authenticated using (public.is_member(id));
  drop policy if exists edit on public.groups;
  create policy edit on public.groups for update to authenticated using (public.is_member(id)) with check (public.is_member(id));
  drop policy if exists mine on public.members;
  create policy mine on public.members for select to authenticated using (public.is_member(group_id));
  foreach t in array array['players', 'matches', 'live', 'attendance'] loop
    execute format('drop policy if exists mine on public.%I', t);
    execute format('create policy mine on public.%I for all to authenticated using (public.is_member(group_id)) with check (public.is_member(group_id))', t);
  end loop; end $$;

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

revoke execute on function public.stamp(), public.new_user(), public.is_member(uuid), public.create_group(text), public.join_group(text), public.leave_group(uuid), public.delete_account(), public.app_stats() from public, anon, authenticated;
grant execute on function public.is_member(uuid), public.create_group(text), public.join_group(text), public.leave_group(uuid), public.delete_account(), public.app_stats() to authenticated;

-- Live updates to every phone in the group.
do $$ declare t text; begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['players', 'matches', 'live', 'attendance'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t); end if;
    end loop; end if; end $$;
