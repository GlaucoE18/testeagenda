-- Tabela de auditórios
create table if not exists public.auditoriums (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  capacity integer not null check (capacity > 0),
  location text not null,
  equipment text[], -- Array de equipamentos disponíveis
  hourly_rate decimal(10,2),
  is_active boolean default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS
alter table public.auditoriums enable row level security;

-- Políticas RLS para auditoriums (todos os usuários autenticados podem ver)
create policy "auditoriums_select_authenticated" on public.auditoriums for select using (auth.uid() is not null);
create policy "auditoriums_insert_admin" on public.auditoriums for insert with check (
  exists (
    select 1 from public.profiles 
    where id = auth.uid() and role in ('admin', 'manager')
  )
);
create policy "auditoriums_update_admin" on public.auditoriums for update using (
  exists (
    select 1 from public.profiles 
    where id = auth.uid() and role in ('admin', 'manager')
  )
);
create policy "auditoriums_delete_admin" on public.auditoriums for delete using (
  exists (
    select 1 from public.profiles 
    where id = auth.uid() and role = 'admin'
  )
);

-- Trigger para updated_at na tabela auditoriums
create trigger auditoriums_updated_at
  before update on public.auditoriums
  for each row execute function public.handle_updated_at();
