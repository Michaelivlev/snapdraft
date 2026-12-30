-- People tab for the admin, and requests for access from people who have no invitation.
-- A request opens nothing. It is a line in a list that only the admin sees; access is still given by admin_add.
create table public.requests(
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 200),
  name text not null check (char_length(name) between 1 and 60),
  note text not null default '' check (char_length(note) <= 300),
  src text not null,
  created_at timestamptz not null default now());
alter table public.requests enable row level security;
revoke all on public.requests from anon, authenticated;
grant select, insert, delete on public.requests to service_role;

-- called only by the "join" function. src = keyed hash of the sender's address, kept with the request.
-- Limits against flooding: 3 a day from one address, 20 an hour and 100 waiting in total.
-- The answer never tells whether an email is already known.
create function public.request_add(p_email text, p_name text, p_note text, p_src text) returns text language plpgsql security definer set search_path='' as $$
declare e text := lower(trim(p_email));
begin
  if e !~ '^[^@[:space:]<>"]+@[^@[:space:]<>"]+\.[^@[:space:]<>"]+$' or char_length(e) > 200 then return 'email'; end if;
  perform pg_advisory_xact_lock(7230001);
  delete from public.requests where created_at < now() - interval '60 days';
  if exists(select 1 from public.requests where email = e) then return 'ok'; end if;
  if (select count(*) from public.requests where src = p_src and created_at > now() - interval '1 day') >= 3
    or (select count(*) from public.requests where created_at > now() - interval '1 hour') >= 20
    or (select count(*) from public.requests) >= 100 then return 'many'; end if;
  insert into public.requests(email, name, note, src) values (e, left(trim(p_name), 60), left(trim(p_note), 300), p_src);
  return 'ok';
end $$;
revoke all on function public.request_add(text, text, text, text) from public, anon, authenticated;
grant execute on function public.request_add(text, text, text, text) to service_role;

create function public.admin_request_done(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.requests where id = p_id;
end $$;
revoke all on function public.admin_request_done(uuid) from public, anon;
grant execute on function public.admin_request_done(uuid) to authenticated;

-- everything the people tab shows, in one call
create or replace function public.admin_people() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not priv.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'email', email, 'role', role, 'active', active) order by name) from public.profiles), '[]'::jsonb),
    'members', coalesce((select jsonb_agg(jsonb_build_object('user', user_id, 'session', session_id, 'edit', can_edit)) from public.members), '[]'::jsonb),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'closed', closed) order by created_at desc) from public.sessions), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'email', email, 'name', name, 'note', note, 'at', created_at) order by created_at) from public.requests), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'email', email, 'session', session_id, 'edit', can_edit, 'expires', expires_at) order by created_at)
                from public.invites where used_at is null and expires_at > now() and kind = 'join' and role = 'member'), '[]'::jsonb));
end $$;

-- requests are erased after 60 days also when nobody sends a new one
create extension if not exists pg_cron;
select cron.schedule('erase-old-requests', '17 2 * * *', $$delete from public.requests where created_at < now() - interval '60 days'$$);
