-- Progresso de cada pessoa: uma linha por usuário.
create table public.progresso(user_id uuid primary key references auth.users(id) on delete cascade, dados jsonb not null check (pg_column_size(dados)<3000000), atualizado timestamptz not null default now());
-- Uma cópia por dia, feita pelo próprio banco. O aplicativo só consegue ler.
create table public.copias(user_id uuid not null references auth.users(id) on delete cascade, dia date not null, dados jsonb not null, feita timestamptz not null default now(), primary key(user_id,dia));
-- Convites: só a função do servidor acessa.
create table public.convites(hash text primary key, usuario text, dono boolean not null default false, expira timestamptz not null, usado timestamptz);
alter table public.progresso enable row level security;
alter table public.copias enable row level security;
alter table public.convites enable row level security;
create policy "ler o meu" on public.progresso for select to authenticated using ((select auth.uid())=user_id);
create policy "criar o meu" on public.progresso for insert to authenticated with check ((select auth.uid())=user_id);
create policy "mudar o meu" on public.progresso for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "ler minhas copias" on public.copias for select to authenticated using ((select auth.uid())=user_id);
revoke all on public.progresso,public.copias,public.convites from anon,authenticated;
grant select,insert,update on public.progresso to authenticated;
grant select on public.copias to authenticated;
grant all on public.convites,public.progresso,public.copias to service_role;
create schema if not exists interno;
create function interno.copia_do_dia() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.copias(user_id,dia,dados) values(new.user_id,(now() at time zone 'America/Sao_Paulo')::date,new.dados)
  on conflict(user_id,dia) do update set dados=excluded.dados,feita=now();
  delete from public.copias c where c.user_id=new.user_id and c.dia not in (select x.dia from public.copias x where x.user_id=new.user_id order by x.dia desc limit 21);
  return new;
end $$;
revoke all on function interno.copia_do_dia() from public;
create trigger copia_do_dia after insert or update on public.progresso for each row execute function interno.copia_do_dia();
