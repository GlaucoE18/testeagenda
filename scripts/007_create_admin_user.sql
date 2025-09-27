-- Criar usuário administrador padrão
-- IMPORTANTE: Execute este script após configurar o Supabase Auth

-- Inserir perfil de administrador padrão (será criado automaticamente quando o usuário fizer login)
-- Email: admin@agenda.com
-- Senha: admin123 (altere após primeiro login)

-- Este script será executado após o usuário admin ser criado via Auth
-- Para criar o usuário admin, use o painel do Supabase ou faça registro manual

-- Função para promover usuário a admin (apenas outros admins podem executar)
create or replace function promote_user_to_admin(user_email text)
returns void as $$
begin
  -- Verificar se o usuário atual é admin
  if not exists (
    select 1 from public.profiles 
    where id = auth.uid() and role = 'admin'
  ) then
    raise exception 'Apenas administradores podem promover usuários';
  end if;
  
  -- Promover o usuário
  update public.profiles 
  set role = 'admin', updated_at = now()
  where email = user_email;
  
  if not found then
    raise exception 'Usuário não encontrado';
  end if;
end;
$$ language plpgsql security definer;

-- Função para criar primeiro admin (apenas se não existir nenhum admin)
create or replace function create_first_admin(user_email text)
returns void as $$
begin
  -- Verificar se já existe algum admin
  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'Já existe um administrador no sistema';
  end if;
  
  -- Promover o usuário a admin
  update public.profiles 
  set role = 'admin', updated_at = now()
  where email = user_email;
  
  if not found then
    raise exception 'Usuário não encontrado';
  end if;
end;
$$ language plpgsql security definer;
