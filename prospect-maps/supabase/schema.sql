-- Prospect Maps: tabela de leads + acesso somente para usuários autorizados.
-- Pode rodar mais de uma vez.

create table if not exists public.leads (
  id           uuid primary key default gen_random_uuid(),
  nome         text not null,
  nicho        text,
  tel          text,
  "end"        text,
  cidade       text,
  gmaps        text,
  site         text default 'Não',
  "siteUrl"    text,
  social       text,
  dono         text,
  concorrentes text,
  status       text default 'Não contatado',
  data1        text,
  "dataFU"     text,
  obs          text,
  "varExtra"   text,
  created_at   timestamptz default now()
);

-- Quem pode entrar no CRM. Ter conta no Supabase não basta: precisa estar aqui.
create table if not exists public.crm_members (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.leads       enable row level security;
alter table public.crm_members enable row level security;

-- Remove a política antiga, que deixava qualquer pessoa ler e apagar os leads.
drop policy if exists "public access" on public.leads;

revoke all on public.leads, public.crm_members from anon, authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select on public.crm_members to authenticated;

drop policy if exists "member reads own row" on public.crm_members;
create policy "member reads own row" on public.crm_members
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "members manage leads" on public.leads;
create policy "members manage leads" on public.leads
  for all to authenticated
  using      (exists (select 1 from public.crm_members m where m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.crm_members m where m.user_id = (select auth.uid())));
