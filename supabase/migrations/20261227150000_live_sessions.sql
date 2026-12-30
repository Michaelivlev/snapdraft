-- SnapDraft live PDF sessions.
-- Access rule: only a person with an active profile gets anything, and a profile is made only from an invite
-- that the admin created. A sign-up made directly against the Auth API has no profile, so it sees nothing.
create schema if not exists priv;
revoke all on schema priv from public;
grant usage on schema priv to authenticated, service_role;

create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null check (char_length(name) between 1 and 60),
  role text not null default 'member' check (role in ('admin','member')),
  active boolean not null default true,
  created_at timestamptz not null default now());

create table public.sessions(
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  file_name text not null check (char_length(file_name) between 1 and 200),
  closed boolean not null default false,
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now());

create table public.members(
  session_id uuid references public.sessions(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  can_edit boolean not null default true,
  added_at timestamptz not null default now(),
  primary key (session_id, user_id));
create index members_user on public.members(user_id);

-- one row per markup or comment; deleting only sets the flag, so the change reaches everybody through realtime
create sequence public.marks_rev;
create table public.marks(
  session_id uuid not null references public.sessions(id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,60}$'),
  author uuid not null references public.profiles(id),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 900000),
  deleted boolean not null default false,
  seq int,
  rev bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (session_id, id));
create index marks_author on public.marks(author);

-- measuring scale of every page, shared by all
create table public.page_cals(
  session_id uuid not null references public.sessions(id) on delete cascade,
  page int not null check (page between 0 and 5000),
  cal double precision check (cal > 0 and cal < 1e9),
  primary key (session_id, page));

create table public.invites(
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  kind text not null default 'join' check (kind in ('join','reset')),
  email text not null,
  role text not null default 'member' check (role in ('admin','member')),
  session_id uuid references public.sessions(id) on delete cascade,
  can_edit boolean not null default true,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  used_at timestamptz);
create index invites_email on public.invites(email);
create index invites_session on public.invites(session_id);

-- ---------- who may do what ----------
create function priv.is_admin() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and active and role = 'admin') $$;

create function priv.my_sessions() returns setof uuid language sql stable security definer set search_path='' as
$$ select m.session_id from public.members m join public.profiles p on p.id = m.user_id where p.id = auth.uid() and p.active
   union select s.id from public.sessions s where priv.is_admin() $$;

create function priv.my_write_sessions() returns setof uuid language sql stable security definer set search_path='' as
$$ select s.id from public.sessions s where not s.closed and (priv.is_admin() or exists(
     select 1 from public.members m join public.profiles p on p.id = m.user_id
     where m.session_id = s.id and p.id = auth.uid() and p.active and m.can_edit)) $$;

-- text (a storage folder or a realtime topic) -> may I read this session? bad text is simply "no"
create function priv.can_read_txt(t text) returns boolean language sql stable security definer set search_path='' as
$$ select case when t ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then t::uuid in (select priv.my_sessions()) else false end $$;

create function priv.i_know(u uuid) returns boolean language sql stable security definer set search_path='' as
$$ select u = auth.uid() or exists(select 1 from public.members where user_id = u and session_id in (select priv.my_sessions()))
   or (exists(select 1 from public.profiles where id = u and role = 'admin') and exists(select 1 from public.profiles where id = auth.uid() and active)) $$;

revoke all on all functions in schema priv from public;
grant execute on all functions in schema priv to authenticated;

alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.members enable row level security;
alter table public.marks enable row level security;
alter table public.page_cals enable row level security;
alter table public.invites enable row level security;

revoke all on public.profiles, public.sessions, public.members, public.marks, public.page_cals, public.invites from anon, authenticated;
revoke all on sequence public.marks_rev from anon, authenticated;
grant select (id, name, role, active) on public.profiles to authenticated;
grant select on public.sessions, public.members, public.marks, public.page_cals to authenticated;
grant insert (id, name, file_name), update (name, closed), delete on public.sessions to authenticated;
grant update (can_edit), delete on public.members to authenticated;
grant insert (session_id, id, data, deleted), update (session_id, id, data, deleted) on public.marks to authenticated;
grant insert, update on public.page_cals to authenticated;
grant all on public.profiles, public.sessions, public.members, public.marks, public.page_cals, public.invites to service_role;
grant usage on sequence public.marks_rev to service_role;

create policy p_read on public.profiles for select to authenticated using (priv.i_know(id));
create policy s_read on public.sessions for select to authenticated using (id in (select priv.my_sessions()));
create policy s_add on public.sessions for insert to authenticated with check ((select priv.is_admin()));
create policy s_upd on public.sessions for update to authenticated using ((select priv.is_admin())) with check ((select priv.is_admin()));
create policy s_del on public.sessions for delete to authenticated using ((select priv.is_admin()));
create policy m_read on public.members for select to authenticated using (session_id in (select priv.my_sessions()));
create policy m_upd on public.members for update to authenticated using ((select priv.is_admin())) with check ((select priv.is_admin()));
create policy m_del on public.members for delete to authenticated using ((select priv.is_admin()));
create policy k_read on public.marks for select to authenticated using (session_id in (select priv.my_sessions()));
create policy k_add on public.marks for insert to authenticated with check (session_id in (select priv.my_write_sessions()));
-- everybody changes only his own markups; the admin may change all
create policy k_upd on public.marks for update to authenticated
  using (session_id in (select priv.my_write_sessions()) and (author = (select auth.uid()) or (select priv.is_admin())))
  with check (session_id in (select priv.my_write_sessions()) and (author = (select auth.uid()) or (select priv.is_admin())));
create policy c_read on public.page_cals for select to authenticated using (session_id in (select priv.my_sessions()));
create policy c_add on public.page_cals for insert to authenticated with check (session_id in (select priv.my_write_sessions()));
create policy c_upd on public.page_cals for update to authenticated using (session_id in (select priv.my_write_sessions())) with check (session_id in (select priv.my_write_sessions()));

-- author, comment number and version are set here, never by the browser
create function priv.mark_stamp() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op = 'INSERT' then
    new.author := auth.uid(); new.seq := null;
    if new.data->>'t' = 'note' then
      perform pg_advisory_xact_lock(hashtextextended(new.session_id::text, 0));
      select coalesce(max(seq), 0) + 1 into new.seq from public.marks where session_id = new.session_id;
    end if;
  else
    new.session_id := old.session_id; new.id := old.id; new.author := old.author; new.seq := old.seq;
  end if;
  if new.deleted then new.data := '{}'::jsonb; end if;
  new.rev := nextval('public.marks_rev'); new.updated_at := now();
  return new;
end $$;
revoke all on function priv.mark_stamp() from public;
create trigger mark_stamp before insert or update on public.marks for each row execute function priv.mark_stamp();

-- ---------- calls from the app ----------
create function public.my_access(p_session uuid) returns text language sql stable security definer set search_path='' as
$$ select case when p_session in (select priv.my_write_sessions()) then case when priv.is_admin() then 'admin' else 'edit' end
               when p_session in (select priv.my_sessions()) then 'view' end $$;

create function priv.new_code(p_kind text, p_email text, p_session uuid, p_edit boolean) returns text language plpgsql security definer set search_path='' as $$
declare c text := translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/=', '-_');
begin
  insert into public.invites(code_hash, kind, email, session_id, can_edit)
  values (encode(extensions.digest(c, 'sha256'), 'hex'), p_kind, p_email, p_session, p_edit);
  return c;
end $$;
revoke all on function priv.new_code(text, text, uuid, boolean) from public;

-- give a person access to a session: at once when registered, else an invite code for the link
create function public.admin_add(p_session uuid, p_email text, p_edit boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare e text := lower(trim(p_email)); u public.profiles;
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if e !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(e) > 200 then raise exception 'bad email' using errcode = '22023'; end if;
  if not exists(select 1 from public.sessions where id = p_session) then raise exception 'no session' using errcode = '22023'; end if;
  select * into u from public.profiles where email = e;
  if found then
    update public.profiles set active = true where id = u.id;
    insert into public.members(session_id, user_id, can_edit) values (p_session, u.id, p_edit)
      on conflict (session_id, user_id) do update set can_edit = excluded.can_edit;
    return jsonb_build_object('status', 'added', 'name', u.name);
  end if;
  delete from public.invites where email = e and session_id = p_session and used_at is null;
  return jsonb_build_object('status', 'invite', 'code', priv.new_code('join', e, p_session, p_edit));
end $$;

create function public.admin_people() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'email', email, 'role', role, 'active', active) order by name) from public.profiles), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'email', email, 'session', session_id, 'edit', can_edit, 'expires', expires_at) order by created_at)
                from public.invites where used_at is null and expires_at > now() and kind = 'join' and role = 'member'), '[]'::jsonb));
end $$;

create function public.admin_set_active(p_user uuid, p_active boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not priv.is_admin() or p_user = auth.uid() then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.profiles set active = p_active where id = p_user;
  if not p_active then delete from auth.sessions where user_id = p_user; end if;
end $$;

create function public.admin_reset(p_user uuid) returns text language plpgsql security definer set search_path='' as $$
declare e text;
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  select email into e from public.profiles where id = p_user;
  if e is null then raise exception 'no user' using errcode = '22023'; end if;
  delete from public.invites where email = e and kind = 'reset' and used_at is null;
  return priv.new_code('reset', e, null, true);
end $$;

create function public.admin_cancel_invite(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.invites where id = p_id and used_at is null;
end $$;

-- ---------- used only by the "join" function (service role) ----------
create function public.join_check(p_hash text) returns jsonb language sql stable security definer set search_path='' as
$$ select jsonb_build_object('email', i.email, 'kind', i.kind, 'session', s.name, 'user', (select u.id from auth.users u where lower(u.email) = i.email limit 1))
   from public.invites i left join public.sessions s on s.id = i.session_id where i.code_hash = p_hash and i.used_at is null and i.expires_at > now() $$;

create function public.join_finish(p_hash text, p_user uuid, p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare i public.invites;
begin
  update public.invites set used_at = now() where code_hash = p_hash and used_at is null and expires_at > now() returning * into i;
  if not found then raise exception 'bad code' using errcode = '22023'; end if;
  if not exists(select 1 from auth.users where id = p_user and lower(email) = i.email) then raise exception 'wrong user' using errcode = '22023'; end if;
  delete from auth.sessions where user_id = p_user;
  if i.kind = 'reset' then return jsonb_build_object('email', i.email); end if;
  insert into public.profiles(id, email, name, role) values (p_user, i.email, p_name, i.role) on conflict (id) do nothing;
  insert into public.members(session_id, user_id, can_edit)
    select session_id, p_user, bool_or(can_edit) from public.invites
    where email = i.email and kind = 'join' and session_id is not null and (id = i.id or (used_at is null and expires_at > now())) group by session_id
    on conflict do nothing;
  update public.invites set used_at = now() where email = i.email and kind = 'join' and used_at is null;
  return jsonb_build_object('email', i.email, 'session', i.session_id);
end $$;

revoke all on function public.my_access(uuid), public.admin_add(uuid, text, boolean), public.admin_people(), public.admin_set_active(uuid, boolean),
  public.admin_reset(uuid), public.admin_cancel_invite(uuid), public.join_check(text), public.join_finish(text, uuid, text) from public, anon, authenticated;
grant execute on function public.my_access(uuid), public.admin_add(uuid, text, boolean), public.admin_people(), public.admin_set_active(uuid, boolean),
  public.admin_reset(uuid), public.admin_cancel_invite(uuid) to authenticated;
grant execute on function public.join_check(text), public.join_finish(text, uuid, text) to service_role;

-- ---------- live updates ----------
alter publication supabase_realtime add table public.marks, public.page_cals;
-- the private channel live:<session id> carries only who is connected and "check again" hints
create policy live_read on realtime.messages for select to authenticated using (priv.can_read_txt(substr((select realtime.topic()), 6)) and (select realtime.topic()) like 'live:%');
create policy live_send on realtime.messages for insert to authenticated with check (priv.can_read_txt(substr((select realtime.topic()), 6)) and (select realtime.topic()) like 'live:%');

-- ---------- the PDF files: <session id>/file.pdf in a private bucket ----------
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values ('pdfs', 'pdfs', false, 52428800, array['application/pdf']);
create policy pdf_read on storage.objects for select to authenticated using (bucket_id = 'pdfs' and priv.can_read_txt(split_part(name, '/', 1)));
create policy pdf_add on storage.objects for insert to authenticated with check (bucket_id = 'pdfs' and (select priv.is_admin()));
create policy pdf_del on storage.objects for delete to authenticated using (bucket_id = 'pdfs' and (select priv.is_admin()));
