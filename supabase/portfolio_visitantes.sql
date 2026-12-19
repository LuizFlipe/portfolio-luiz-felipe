-- Count consenting browsers once per São Paulo calendar day.
create schema portfolio_metrics;
revoke all on schema portfolio_metrics from public, anon, authenticated;
grant usage on schema portfolio_metrics to anon;

create table portfolio_metrics.visitor_days (
  visit_day date not null default (statement_timestamp() at time zone 'America/Sao_Paulo')::date,
  visitor_id uuid not null,
  primary key (visit_day, visitor_id)
);
alter table portfolio_metrics.visitor_days enable row level security;
revoke all on portfolio_metrics.visitor_days from public, anon, authenticated;
grant insert (visitor_id) on portfolio_metrics.visitor_days to anon;
create policy record_browser_today on portfolio_metrics.visitor_days
  for insert to anon with check (
    visit_day = (statement_timestamp() at time zone 'America/Sao_Paulo')::date
    and visitor_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
  );

create function public.record_portfolio_visit(browser_id uuid)
returns void language sql volatile security invoker set search_path = ''
as $$
  insert into portfolio_metrics.visitor_days (visitor_id)
  values (browser_id)
  on conflict do nothing;
$$;
revoke all on function public.record_portfolio_visit(uuid) from public, anon, authenticated;
grant execute on function public.record_portfolio_visit(uuid) to anon;

-- Only project administrators can query these reports. Never sum daily unique counts.
create view public.portfolio_visitantes with (security_invoker = true) as
with dates as (
  select (statement_timestamp() at time zone 'America/Sao_Paulo')::date as today
)
select p.periodo, count(distinct v.visitor_id) as visitantes_unicos,
       d.today - p.inicio as de, d.today - p.fim as ate
from dates d cross join (values
  (1,'Hoje',0,0), (2,'Ontem',1,1), (3,'Últimos 7 dias',6,0), (4,'Últimos 30 dias',29,0)
) p(ordem,periodo,inicio,fim)
left join portfolio_metrics.visitor_days v
  on v.visit_day between d.today - p.inicio and d.today - p.fim
group by p.ordem,p.periodo,d.today,p.inicio,p.fim
order by p.ordem;
create view public.portfolio_visitantes_por_dia with (security_invoker = true) as
select visit_day as dia, count(*) as visitantes_unicos
from portfolio_metrics.visitor_days
group by visit_day order by visit_day desc;
revoke all on public.portfolio_visitantes, public.portfolio_visitantes_por_dia from public, anon, authenticated;
notify pgrst, 'reload schema';
