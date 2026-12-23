-- Las fotos pasan a pertenecer a un evento (una boda, una preboda…) y cada
-- una indica si sale en la web. Compatible con la versión anterior de la web:
-- category, area y venue siguen en portfolio_photos, pero ya no se rellenan.
create table public.portfolio_events (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Preboda', 'Boda', 'Postboda')),
  area text not null check (char_length(area) between 2 and 60),
  venue text check (char_length(venue) <= 80),
  cover_id uuid,
  created_at timestamptz not null default now()
);

alter table public.portfolio_photos
  add column event_id uuid references public.portfolio_events (id) on delete restrict,
  add column visible boolean not null default false,
  alter column category drop not null,
  alter column area drop not null;

alter table public.portfolio_events
  add constraint portfolio_events_cover_id_fkey
  foreign key (cover_id) references public.portfolio_photos (id) on delete set null;

create index portfolio_photos_event_id_idx on public.portfolio_photos (event_id, created_at desc);
create index portfolio_events_cover_id_idx on public.portfolio_events (cover_id);

alter table public.portfolio_events enable row level security;
revoke all on public.portfolio_events from anon, authenticated;
grant select, insert, update, delete on public.portfolio_events to service_role;
grant update on public.portfolio_photos to service_role;

-- Fotos ya subidas: un evento por cada combinación de tipo, provincia y sitio.
insert into public.portfolio_events (category, area, venue, created_at)
select category, area, venue, min(created_at)
from public.portfolio_photos
group by category, area, venue;

update public.portfolio_photos p
set event_id = e.id
from public.portfolio_events e
where e.category = p.category and e.area = p.area and e.venue is not distinct from p.venue;

-- Máximo 20 visibles por evento, repartidas por toda la subida para que se
-- vea el día entero y no solo el principio.
with ordered as (
  select id,
    row_number() over (partition by event_id order by created_at desc) - 1 as i,
    count(*) over (partition by event_id) as total
  from public.portfolio_photos
)
update public.portfolio_photos p
set visible = true
from ordered o
where o.id = p.id
  and (o.total <= 20 or floor(o.i * 20.0 / o.total) <> floor((o.i - 1) * 20.0 / o.total));
