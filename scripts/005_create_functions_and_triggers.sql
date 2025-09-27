-- Função para criar perfil automaticamente quando um usuário se registra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'role', 'staff')
  )
  on conflict (id) do nothing;
  
  return new;
end;
$$;

-- Trigger para criar perfil automaticamente
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Função para verificar conflitos de horário de eventos
create or replace function public.check_event_conflict(
  p_auditorium_id uuid,
  p_start_time timestamp with time zone,
  p_end_time timestamp with time zone,
  p_event_id uuid default null
)
returns boolean
language plpgsql
as $$
declare
  conflict_count integer;
begin
  select count(*)
  into conflict_count
  from public.events
  where auditorium_id = p_auditorium_id
    and status in ('confirmed', 'pending')
    and (p_event_id is null or id != p_event_id)
    and (
      (start_time <= p_start_time and end_time > p_start_time) or
      (start_time < p_end_time and end_time >= p_end_time) or
      (start_time >= p_start_time and end_time <= p_end_time)
    );
  
  return conflict_count > 0;
end;
$$;

-- Função para calcular custo do evento baseado na duração
create or replace function public.calculate_event_cost(
  p_auditorium_id uuid,
  p_start_time timestamp with time zone,
  p_end_time timestamp with time zone
)
returns decimal(10,2)
language plpgsql
as $$
declare
  hourly_rate decimal(10,2);
  duration_hours decimal(10,2);
  total_cost decimal(10,2);
begin
  -- Buscar taxa por hora do auditório
  select a.hourly_rate
  into hourly_rate
  from public.auditoriums a
  where a.id = p_auditorium_id;
  
  if hourly_rate is null then
    return 0;
  end if;
  
  -- Calcular duração em horas (mínimo 1 hora)
  duration_hours := greatest(
    extract(epoch from (p_end_time - p_start_time)) / 3600,
    1
  );
  
  total_cost := hourly_rate * duration_hours;
  
  return total_cost;
end;
$$;
