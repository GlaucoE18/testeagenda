-- Tabela de eventos
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  auditorium_id uuid not null references public.auditoriums(id) on delete cascade,
  organizer_name text not null,
  organizer_email text not null,
  organizer_phone text,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone not null,
  expected_attendees integer check (expected_attendees > 0),
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  total_cost decimal(10,2),
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'cancelled')),
  special_requirements text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Constraint para garantir que end_time seja após start_time
  constraint events_time_check check (end_time > start_time)
);

-- Habilitar RLS
alter table public.events enable row level security;

-- Políticas RLS para events (todos os usuários autenticados podem ver)
create policy "events_select_authenticated" on public.events for select using (auth.uid() is not null);
create policy "events_insert_authenticated" on public.events for insert with check (auth.uid() is not null);
create policy "events_update_authenticated" on public.events for update using (auth.uid() is not null);
create policy "events_delete_admin" on public.events for delete using (
  exists (
    select 1 from public.profiles 
    where id = auth.uid() and role in ('admin', 'manager')
  )
);

-- Trigger para updated_at na tabela events
create trigger events_updated_at
  before update on public.events
  for each row execute function public.handle_updated_at();

-- Índices para melhor performance
create index if not exists events_auditorium_id_idx on public.events(auditorium_id);
create index if not exists events_start_time_idx on public.events(start_time);
create index if not exists events_status_idx on public.events(status);
