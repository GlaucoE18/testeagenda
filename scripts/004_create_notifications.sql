-- Tabela de notificações
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null check (type in ('event_reminder', 'event_cancelled', 'event_updated', 'system')),
  is_read boolean default false,
  scheduled_for timestamp with time zone,
  sent_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS
alter table public.notifications enable row level security;

-- Políticas RLS para notifications (usuários só veem suas próprias notificações)
create policy "notifications_select_own" on public.notifications for select using (auth.uid() = user_id);
create policy "notifications_insert_authenticated" on public.notifications for insert with check (auth.uid() is not null);
create policy "notifications_update_own" on public.notifications for update using (auth.uid() = user_id);
create policy "notifications_delete_own" on public.notifications for delete using (auth.uid() = user_id);

-- Índices para melhor performance
create index if not exists notifications_user_id_idx on public.notifications(user_id);
create index if not exists notifications_event_id_idx on public.notifications(event_id);
create index if not exists notifications_scheduled_for_idx on public.notifications(scheduled_for);
