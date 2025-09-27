-- Inserir auditórios de exemplo
insert into public.auditoriums (name, description, capacity, location, equipment, hourly_rate) values
  (
    'Auditório Principal',
    'Auditório principal com equipamentos de última geração',
    200,
    'Térreo - Ala Norte',
    array['Projetor 4K', 'Sistema de som', 'Microfones sem fio', 'Ar condicionado', 'Iluminação LED'],
    150.00
  ),
  (
    'Sala de Conferências A',
    'Sala ideal para reuniões e apresentações corporativas',
    50,
    '1º Andar - Ala Sul',
    array['TV 65"', 'Sistema de videoconferência', 'Ar condicionado', 'Mesa de reunião'],
    80.00
  ),
  (
    'Auditório Multiuso',
    'Espaço versátil para diversos tipos de eventos',
    100,
    'Térreo - Ala Sul',
    array['Projetor', 'Sistema de som básico', 'Palco móvel', 'Ar condicionado'],
    100.00
  ),
  (
    'Sala de Treinamento B',
    'Sala equipada para treinamentos e workshops',
    30,
    '2º Andar - Ala Norte',
    array['Projetor', 'Quadro branco', 'Ar condicionado', 'Mesas modulares'],
    60.00
  );

-- Inserir alguns eventos de exemplo (apenas se não existirem)
insert into public.events (
  title, 
  description, 
  auditorium_id, 
  organizer_name, 
  organizer_email, 
  start_time, 
  end_time, 
  expected_attendees, 
  status,
  total_cost
)
select 
  'Reunião Mensal de Diretoria',
  'Reunião mensal para discussão de resultados e planejamento',
  a.id,
  'João Silva',
  'joao.silva@empresa.com',
  timezone('utc', now() + interval '1 day' + interval '9 hours'),
  timezone('utc', now() + interval '1 day' + interval '11 hours'),
  15,
  'confirmed',
  160.00
from public.auditoriums a 
where a.name = 'Sala de Conferências A'
limit 1;

insert into public.events (
  title, 
  description, 
  auditorium_id, 
  organizer_name, 
  organizer_email, 
  start_time, 
  end_time, 
  expected_attendees, 
  status,
  total_cost
)
select 
  'Treinamento de Segurança',
  'Treinamento obrigatório sobre normas de segurança no trabalho',
  a.id,
  'Maria Santos',
  'maria.santos@empresa.com',
  timezone('utc', now() + interval '3 days' + interval '14 hours'),
  timezone('utc', now() + interval '3 days' + interval '17 hours'),
  80,
  'confirmed',
  300.00
from public.auditoriums a 
where a.name = 'Auditório Principal'
limit 1;
