-- Corrigir recursão infinita nas políticas RLS da tabela profiles

-- Remover política problemática
drop policy if exists "profiles_select_admin" on public.profiles;

-- Criar função auxiliar para verificar se usuário é admin (sem RLS)
create or replace function public.is_admin(user_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles 
    where id = user_id and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Criar função auxiliar para verificar se usuário é manager ou admin (sem RLS)
create or replace function public.is_manager_or_admin(user_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles 
    where id = user_id and role in ('admin', 'manager')
  );
end;
$$ language plpgsql security definer;

-- Política corrigida para admins verem todos os perfis (usando função auxiliar)
create policy "profiles_select_admin" on public.profiles for select using (
  public.is_admin(auth.uid())
);

-- Política para managers verem perfis da equipe
create policy "profiles_select_manager" on public.profiles for select using (
  public.is_manager_or_admin(auth.uid())
);

-- Política para admins atualizarem qualquer perfil
create policy "profiles_update_admin" on public.profiles for update using (
  public.is_admin(auth.uid())
);

-- Política para admins deletarem qualquer perfil
create policy "profiles_delete_admin" on public.profiles for delete using (
  public.is_admin(auth.uid())
);

-- Política para admins inserirem novos perfis
create policy "profiles_insert_admin" on public.profiles for insert with check (
  public.is_admin(auth.uid())
);
