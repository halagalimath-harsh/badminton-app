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
begin
  if tg_op = 'UPDATE' and new.group_id <> old.group_id then raise exception 'Rows stay in their group'; end if;
  new.updated_at := now(); return new;
end $$;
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
  if (select count(*) from public.groups where owner = auth.uid()) >= 5 then raise exception 'You already own 5 groups. Delete one first'; end if;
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
  update public.groups set owner = auth.uid() where id = g.id and owner is null returning * into g;
  if not found then select * into g from public.groups where code = upper(regexp_replace(invite, '[^A-Za-z0-9]', '', 'g')); end if;
  return g;
end $$;

create or replace function public.leave_group(g uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.members where group_id = g and user_id = auth.uid() $$;

-- Removes the account and login, and groups nobody else is in. Matches stay with the group, under the player's name there.
create or replace function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from public.groups g where exists (select 1 from public.members where group_id = g.id and user_id = auth.uid()) and not exists (select 1 from public.members where group_id = g.id and user_id <> auth.uid());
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

-- Owner and member rules. Forbidden changes are quietly ignored, so older app versions keep working and get the right data back.
alter table public.extras add column if not exists by_user uuid references auth.users (id) on delete set null;
create or replace function public.is_owner(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.groups where id = g and owner = auth.uid()) $$;
drop policy if exists edit on public.groups;
create policy edit on public.groups for update to authenticated using (public.is_owner(id)) with check (public.is_owner(id));

create or replace function public.guard_players() returns trigger language plpgsql security definer set search_path = '' as $$
declare me text := auth.uid()::text; mine boolean;
begin
  if me is null or public.is_owner(new.group_id) or not public.is_member(new.group_id) then return new; end if;
  if tg_op = 'INSERT' then
    -- For an existing player the update rules below decide.
    if exists (select 1 from public.players where group_id = new.group_id and id = new.id) or new.data ->> 'u' = me then return new; end if;
    new.data := (new.data - 'u') || '{"g": true}'; -- members add guests; the owner can make them regular players
    return new;
  end if;
  if old.data ->> 'u' = me and new.data ->> 'u' = me then new.data := new.data || '{"off": false}'; return new; end if;
  if not old.data ? 'u' and new.data ->> 'u' = me then
    select exists (select 1 from public.players where group_id = new.group_id and data ->> 'u' = me) into mine;
    if not mine then new.data := (old.data - 'g') || jsonb_build_object('u', me); return new; end if;
  end if;
  if old.data -> 'g' = 'true' and new.data -> 'g' = 'true' and not new.data ? 'u' then return new; end if;
  return old;
end $$;
create or replace function public.guard_matches() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_owner(new.group_id) or old.updated_at is null then return new; end if;
  if to_timestamp((old.data ->> 'ts')::numeric / 1000) > now() - interval '24 hours' then return new; end if;
  return old;
end $$;
create or replace function public.guard_attendance() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_owner(new.group_id) or new.day >= (now() at time zone 'utc')::date - 2 then return new; end if;
  if tg_op = 'UPDATE' then return old; end if;
  if exists (select 1 from public.attendance where group_id = new.group_id and day = new.day and player_id = new.player_id) then return new; end if;
  return null;
end $$;
create or replace function public.guard_extras() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'UPDATE' then
    new.by_user := old.by_user;
    if public.is_owner(new.group_id) or old.by_user = auth.uid() then return new; end if;
    return old;
  end if;
  new.by_user := auth.uid();
  if exists (select 1 from public.extras where group_id = new.group_id and id = new.id) or public.is_owner(new.group_id) or new.data ->> 't' is distinct from 'pay' then return new; end if;
  -- "Paid" may be marked by the person who gave or got the money.
  if exists (select 1 from public.players where group_id = new.group_id and data ->> 'u' = auth.uid()::text and id in (new.data ->> 'by', new.data -> 'for' ->> 0)) then return new; end if;
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['players', 'matches', 'attendance', 'extras'] loop
    execute format('drop trigger if exists guard on public.%I', t);
    execute format('create trigger guard before %s on public.%I for each row execute function public.guard_%s()', case when t = 'matches' then 'update' else 'insert or update' end, t, t);
  end loop; end $$;

-- A group always has an owner. When the owner leaves, the longest member takes over.
-- An empty group is kept, so that someone who left by mistake can come back with the code.
-- Someone who left is no longer in the list of players. Their matches stay.
create or replace function public.next_owner() returns trigger language plpgsql security definer set search_path = '' as $$
declare n uuid;
begin
  select user_id into n from public.members where group_id = old.group_id order by joined_at, user_id limit 1;
  update public.groups set owner = n where id = old.group_id and (owner is null or owner = old.user_id);
  update public.players set data = data || '{"off": true}' where group_id = old.group_id and data ->> 'u' = old.user_id::text;
  return null;
end $$;
drop trigger if exists next_owner on public.members;
create trigger next_owner after delete on public.members for each row execute function public.next_owner();

create or replace function public.group_people(g uuid) returns table (user_id uuid, name text, is_owner boolean, joined_at timestamptz) language sql stable security definer set search_path = '' as $$
  select m.user_id, p.name, m.user_id = x.owner, m.joined_at from public.members m join public.groups x on x.id = m.group_id join public.profiles p on p.id = m.user_id
  where m.group_id = g and public.is_member(g) order by m.user_id = x.owner desc, m.joined_at $$;
create or replace function public.remove_member(g uuid, who uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner(g) or who = auth.uid() then raise exception 'Only the group owner can do this'; end if;
  delete from public.members where group_id = g and user_id = who;
end $$;
create or replace function public.pass_owner(g uuid, who uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner(g) or not exists (select 1 from public.members where group_id = g and user_id = who) then raise exception 'Only the group owner can do this'; end if;
  update public.groups set owner = who where id = g;
end $$;
create or replace function public.new_code(g uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if not public.is_owner(g) then raise exception 'Only the group owner can do this'; end if;
  loop
    c := ''; for i in 0..7 loop c := c || substr(abc, 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 31, 1); end loop;
    begin update public.groups set code = c where id = g; return c; exception when unique_violation then null; end;
  end loop;
end $$;
create or replace function public.delete_group(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner(g) then raise exception 'Only the group owner can do this'; end if;
  delete from public.groups where id = g;
end $$;
revoke execute on function public.is_owner(uuid), public.guard_players(), public.guard_matches(), public.guard_attendance(), public.guard_extras(), public.next_owner(), public.group_people(uuid), public.remove_member(uuid, uuid), public.pass_owner(uuid, uuid), public.new_code(uuid), public.delete_group(uuid) from public, anon, authenticated;
grant execute on function public.is_owner(uuid), public.group_people(uuid), public.remove_member(uuid, uuid), public.pass_owner(uuid, uuid), public.new_code(uuid), public.delete_group(uuid) to authenticated;

-- Usernames, photos, invitations, and "I will be late".
alter table public.attendance add column if not exists late smallint check (late between 0 and 60);
alter table public.profiles add column if not exists username text;
do $$ begin alter table public.profiles add constraint profiles_username_ok check (username ~ '^[a-z0-9_.]{3,20}$'); exception when duplicate_object then null; end $$;
create unique index if not exists profiles_username on public.profiles (username);
create or replace function public.free_username(n text) returns text language plpgsql security definer set search_path = '' as $$
declare b text := left(regexp_replace(lower(n), '[^a-z0-9]', '', 'g'), 14); u text; i int := 1;
begin
  if char_length(b) < 3 then b := 'player' || b; end if;
  u := b; while exists (select 1 from public.profiles where username = u) loop i := i + 1; u := b || i; end loop;
  return u;
end $$;
do $$ declare r record; begin for r in select id, name from public.profiles where username is null order by created_at loop update public.profiles set username = public.free_username(r.name) where id = r.id; end loop; end $$;
create or replace function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), 'Player'), 18);
begin
  begin insert into public.profiles (id, name, username) values (new.id, n, public.free_username(n)) on conflict (id) do nothing;
  exception when unique_violation then insert into public.profiles (id, name) values (new.id, n) on conflict do nothing; end; -- two at the same moment
  return new;
end $$;
create or replace function public.set_username(u text) returns text language plpgsql security definer set search_path = '' as $$
declare v text := lower(trim(leading '@' from trim(u)));
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  if v !~ '^[a-z0-9_.]{3,20}$' then raise exception 'Use 3 to 20 letters or numbers, with no spaces'; end if;
  begin update public.profiles set username = v where id = auth.uid(); exception when unique_violation then raise exception 'Someone already has this username'; end;
  return v;
end $$;

-- A small square photo that each person adds for themselves. Only people in the same group can see it.
create table if not exists public.faces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  img text not null check (char_length(img) <= 60000 and img ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'),
  updated_at timestamptz not null default now()
);
create or replace function public.shares_group(who uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members a join public.members b on b.group_id = a.group_id where a.user_id = auth.uid() and b.user_id = who) $$;
alter table public.faces enable row level security;
revoke all on public.faces from anon, authenticated;
grant select on public.faces to authenticated;
drop policy if exists look on public.faces;
create policy look on public.faces for select to authenticated using (user_id = (select auth.uid()) or public.shares_group(user_id));
create or replace function public.set_face(photo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  if photo is null then delete from public.faces where user_id = auth.uid(); return; end if;
  insert into public.faces (user_id, img) values (auth.uid(), photo) on conflict (user_id) do update set img = excluded.img, updated_at = now();
end $$;

-- The owner invites a person by username or email. It waits in their app until they answer, also when they make their account later.
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  email text check (char_length(email) <= 254),
  player_id text check (char_length(player_id) <= 40),
  by_user uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check ((user_id is null) <> (email is null)), unique (group_id, user_id), unique (group_id, email)
);
create index if not exists invites_user on public.invites (user_id);
create index if not exists invites_email on public.invites (email);
alter table public.invites enable row level security;
revoke all on public.invites from anon, authenticated;

-- Only a whole username or a whole email finds someone. There is no way to browse people.
create or replace function public.find_person(q text) returns table (user_id uuid, name text, username text, img text) language plpgsql security definer set search_path = '' as $$
declare v text := lower(trim(leading '@' from trim(q)));
begin
  if not exists (select 1 from public.groups where owner = auth.uid()) then raise exception 'Only the group owner can do this'; end if;
  perform pg_sleep(0.3);
  return query select p.id, p.name, p.username, f.img from public.profiles p join auth.users u on u.id = p.id left join public.faces f on f.user_id = p.id where p.username = v or lower(u.email) = v limit 1;
end $$;
create or replace function public.known_people(g uuid) returns table (user_id uuid, name text, username text) language sql stable security definer set search_path = '' as $$
  select p.id, p.name, p.username from public.profiles p where public.is_owner(g) and p.id <> auth.uid() and public.shares_group(p.id)
    and not exists (select 1 from public.members where group_id = g and user_id = p.id) and not exists (select 1 from public.invites i where i.group_id = g and i.user_id = p.id) order by p.name limit 30 $$;
create or replace function public.invite_person(g uuid, q text, player text default null) returns text language plpgsql security definer set search_path = '' as $$
declare v text := lower(trim(leading '@' from trim(q))); who uuid;
begin
  if not public.is_owner(g) then raise exception 'Only the group owner can do this'; end if;
  if (select count(*) from public.invites where group_id = g) >= 30 then raise exception 'You already have 30 open invitations'; end if;
  select p.id into who from public.profiles p join auth.users u on u.id = p.id where p.username = v or lower(u.email) = v limit 1;
  if who is not null and exists (select 1 from public.members where group_id = g and user_id = who) then raise exception 'You already have this person in the group'; end if;
  if who is null and v !~ '^\S+@\S+\.\S+$' then raise exception 'No one has this username'; end if;
  insert into public.invites (group_id, user_id, email, player_id, by_user) values (g, who, case when who is null then v end, player, auth.uid()) on conflict do nothing;
  return case when who is null then 'new' else 'known' end;
end $$;
create or replace function public.group_invites(g uuid) returns table (id uuid, label text, player_id text) language sql stable security definer set search_path = '' as $$
  select i.id, coalesce(p.name, i.email), i.player_id from public.invites i left join public.profiles p on p.id = i.user_id where i.group_id = g and public.is_owner(g) order by i.created_at $$;
create or replace function public.cancel_invite(i uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.invites where id = i and public.is_owner(group_id) $$;
create or replace function public.my_invites() returns table (id uuid, group_name text, from_name text, people bigint) language sql stable security definer set search_path = '' as $$
  select i.id, g.name, coalesce(p.name, 'A friend'), (select count(*) from public.members m where m.group_id = g.id) from public.invites i join public.groups g on g.id = i.group_id left join public.profiles p on p.id = i.by_user
  where i.user_id = auth.uid() or i.email = (select lower(u.email) from auth.users u where u.id = auth.uid()) order by i.created_at desc limit 10 $$;
create or replace function public.answer_invite(i uuid, yes boolean) returns public.groups language plpgsql security definer set search_path = '' as $$
declare v public.invites; g public.groups;
begin
  delete from public.invites x where x.id = i and (x.user_id = auth.uid() or x.email = (select lower(u.email) from auth.users u where u.id = auth.uid())) returning * into v;
  if v.id is null then raise exception 'You already answered, or the invitation was taken back'; end if;
  if not yes then return null; end if;
  insert into public.members (group_id, user_id) values (v.group_id, auth.uid()) on conflict do nothing;
  if v.player_id is not null and not exists (select 1 from public.players where group_id = v.group_id and data ->> 'u' = auth.uid()::text) then
    update public.players set data = (data - 'g') || jsonb_build_object('u', auth.uid()::text) where group_id = v.group_id and id = v.player_id and not data ? 'u'; end if;
  select * into g from public.groups where id = v.group_id;
  return g;
end $$;
revoke execute on function public.free_username(text), public.set_username(text), public.shares_group(uuid), public.set_face(text), public.find_person(text), public.known_people(uuid), public.invite_person(uuid, text, text), public.group_invites(uuid), public.cancel_invite(uuid), public.my_invites(), public.answer_invite(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_username(text), public.shares_group(uuid), public.set_face(text), public.find_person(text), public.known_people(uuid), public.invite_person(uuid, text, text), public.group_invites(uuid), public.cancel_invite(uuid), public.my_invites(), public.answer_invite(uuid, boolean) to authenticated;

-- Live updates to every phone in the group.
do $$ declare t text; begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['players', 'matches', 'live', 'attendance', 'extras'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t); end if;
    end loop; end if; end $$;
