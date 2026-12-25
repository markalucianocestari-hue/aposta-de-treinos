-- Aposta de treinos: um grupo, um organizador, participantes por convite.

create table public.participants (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('organizer', 'member')),
  joined_at timestamptz not null default now()
);
-- No máximo um organizador.
create unique index one_organizer on public.participants (role) where role = 'organizer';

create table public.invite (
  id int primary key default 1 check (id = 1),
  code text not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
);
insert into public.invite default values;

-- Cada linha é um documento: 'config/contract', 'members/<uid>',
-- 'workouts/<uid>/items/<AAAA-MM-DD>', 'ledger/<id>' etc.
create table public.records (
  path text primary key check (path ~ '^[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+){1,3}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 262144),
  updated_at timestamptz not null default now()
);

create function public.my_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from public.participants where user_id = (select auth.uid()) $$;

create function public.has_organizer() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.participants where role = 'organizer') $$;

-- A primeira conta vira organizadora. As demais precisam do código do convite.
create function public.join_bet(invite_code text default null) returns text
language plpgsql security definer set search_path = ''
as $$
declare r text;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro.'; end if;
  select role into r from public.participants where user_id = auth.uid();
  if r is not null then return r; end if;
  lock table public.participants in exclusive mode;
  if not exists (select 1 from public.participants where role = 'organizer') then
    r := 'organizer';
  elsif exists (select 1 from public.invite where code = trim(invite_code)) then
    r := 'member';
  else
    raise exception 'Convite inválido. Peça o link ao organizador.';
  end if;
  insert into public.participants (user_id, role) values (auth.uid(), r);
  return r;
end $$;

-- Quem pode escrever cada documento. Treinos só no próprio dia
-- (aceita os fusos do Brasil, de Rio Branco a Noronha).
create function public.can_write(p text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select case
    when public.my_role() is null then false
    when split_part(p, '/', 1) in ('config', 'ledger', 'results', 'draws')
      then public.my_role() = 'organizer' and p ~ '^[^/]+/[^/]+$'
    when split_part(p, '/', 1) in ('members', 'votes', 'signatures', 'reviews')
      then p = split_part(p, '/', 1) || '/' || (select auth.uid())::text
    when split_part(p, '/', 1) = 'workouts'
      then p in (
        'workouts/' || (select auth.uid())::text || '/items/' || to_char(now() at time zone 'America/Rio_Branco', 'YYYY-MM-DD'),
        'workouts/' || (select auth.uid())::text || '/items/' || to_char(now() at time zone 'America/Noronha', 'YYYY-MM-DD'))
    else false
  end
$$;

create function public.touch_record() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;
create trigger touch before update on public.records for each row execute function public.touch_record();

alter table public.participants enable row level security;
alter table public.invite enable row level security;
alter table public.records enable row level security;

create policy "participantes veem o grupo" on public.participants for select to authenticated
  using ((select public.my_role()) is not null);
create policy "organizador remove participante" on public.participants for delete to authenticated
  using ((select public.my_role()) = 'organizer' and role = 'member');
create policy "organizador ve o convite" on public.invite for select to authenticated
  using ((select public.my_role()) = 'organizer');

create policy "participantes leem" on public.records for select to authenticated
  using ((select public.my_role()) is not null);
create policy "cria o que pode" on public.records for insert to authenticated
  with check (public.can_write(path));
create policy "altera o que pode" on public.records for update to authenticated
  using (public.can_write(path)) with check (public.can_write(path));
create policy "organizador apaga registros" on public.records for delete to authenticated
  using ((select public.my_role()) = 'organizer' and split_part(path, '/', 1) in ('ledger', 'results', 'draws', 'members'));

revoke all on public.participants, public.invite, public.records from anon, authenticated;
grant select, delete on public.participants to authenticated;
grant select on public.invite to authenticated;
grant select, insert, update, delete on public.records to authenticated;
revoke execute on function public.my_role(), public.has_organizer(), public.join_bet(text), public.can_write(text) from public, anon;
grant execute on function public.my_role(), public.has_organizer(), public.join_bet(text), public.can_write(text) to authenticated;

alter publication supabase_realtime add table public.records;

-- Fotos: bucket privado, uma pasta por pessoa.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('treinos', 'treinos', false, 5242880, array['image/jpeg']);
create policy "participantes veem fotos" on storage.objects for select to authenticated
  using (bucket_id = 'treinos' and (select public.my_role()) is not null);
create policy "envia na propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'treinos' and (select public.my_role()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "apaga da propria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'treinos' and (storage.foldername(name))[1] = (select auth.uid())::text);
