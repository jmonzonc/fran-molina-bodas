-- Entregas privadas: cada boda con sus archivos, que viven en Cloudflare R2.
-- Solo accede el servidor de la web con la clave secreta: RLS activo y sin
-- políticas para anon ni authenticated.
create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{8,80}$'),
  title text not null check (char_length(title) between 2 and 80),
  event_date date,
  code text not null check (code ~ '^[A-Z0-9]{8}$'),
  days smallint not null default 7 check (days between 1 and 90),
  consent_at timestamptz,
  -- Futura: publicación programada. Null: borrador.
  published_at timestamptz,
  expires_at timestamptz,
  -- Archivos ya borrados de R2 al caducar.
  purged_at timestamptz,
  cover_id uuid,
  created_at timestamptz not null default now(),
  check ((published_at is null) = (expires_at is null)),
  check (published_at is null or (expires_at > published_at and consent_at is not null))
);

create table public.delivery_files (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.deliveries (id) on delete cascade,
  kind text not null check (kind in ('photo', 'video', 'zip')),
  name text not null check (char_length(name) between 1 and 200),
  size bigint not null check (size > 0),
  -- Solo las fotos: medidas y peso de la copia ligera.
  width integer check (width > 0),
  height integer check (height > 0),
  web_size integer check (web_size > 0),
  -- Subida por partes sin terminar.
  upload_id text,
  ready boolean not null default false,
  -- ZIP que contiene la copia ligera de la foto. Al borrar un ZIP, sus fotos quedan pendientes de otro.
  zip_id uuid references public.delivery_files (id) on delete set null,
  created_at timestamptz not null default now(),
  check (kind <> 'photo' or (width is not null and height is not null and web_size is not null))
);

alter table public.deliveries
  add constraint deliveries_cover_id_fkey
  foreign key (cover_id) references public.delivery_files (id) on delete set null;

-- El mismo archivo dos veces es una subida que se reanuda, no otra foto.
create unique index delivery_files_same_file_idx
  on public.delivery_files (delivery_id, name, size) where kind <> 'zip';
create index delivery_files_delivery_idx on public.delivery_files (delivery_id, kind, name, id);
create index delivery_files_zip_id_idx on public.delivery_files (zip_id);
create index deliveries_cover_id_idx on public.deliveries (cover_id);
create index deliveries_expires_at_idx on public.deliveries (expires_at) where purged_at is null;

-- Tope de todo lo guardado en R2 a la vez, para no salir nunca de sus 10 GB
-- gratuitos. 8,5 GiB son 9,13 GB: el resto cubre las miniaturas. Cuenta también
-- lo que aún se está subiendo. El cerrojo evita que dos subidas simultáneas
-- pasen la comprobación a la vez. Mismo valor que MAX_TOTAL_BYTES en lib/deliveries.ts.
create function public.check_delivery_storage()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  used bigint;
begin
  perform pg_advisory_xact_lock(hashtext('delivery_storage'));
  select coalesce(sum(size + coalesce(web_size, 0)), 0) into used
  from public.delivery_files where id <> new.id;
  if used + new.size + coalesce(new.web_size, 0) > 9126805504 then
    raise exception 'delivery storage full' using errcode = 'PT409';
  end if;
  return new;
end;
$$;

create trigger delivery_files_storage
before insert or update of size, web_size on public.delivery_files
for each row execute function public.check_delivery_storage();

create view public.delivery_summary with (security_invoker = true) as
select d.*,
  count(f.id) filter (where f.ready and f.kind = 'photo')::int as photos,
  count(f.id) filter (where f.ready and f.kind = 'video')::int as videos,
  count(f.id) filter (where f.ready and f.kind = 'photo' and f.zip_id is null)::int as unzipped,
  count(f.id) filter (where not f.ready and f.kind <> 'zip')::int as unfinished,
  coalesce(sum(f.size + coalesce(f.web_size, 0)), 0)::bigint as bytes
from public.deliveries d
left join public.delivery_files f on f.delivery_id = d.id
group by d.id;

-- Cierra un ZIP recién subido y apunta en él sus fotos, todo o nada: si falta
-- alguna (se retiró mientras se preparaba), el ZIP no llega a publicarse.
create function public.finish_delivery_zip(zip uuid, members uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  target public.delivery_files;
  touched integer;
begin
  select * into strict target from public.delivery_files where id = zip and kind = 'zip' for update;
  update public.delivery_files set zip_id = zip
  where id = any (members) and delivery_id = target.delivery_id and kind = 'photo' and ready and zip_id is null;
  get diagnostics touched = row_count;
  if touched = 0 or touched <> cardinality(members) then
    raise exception 'zip members changed';
  end if;
  update public.delivery_files set ready = true, upload_id = null where id = zip;
end;
$$;

alter table public.deliveries enable row level security;
alter table public.delivery_files enable row level security;
revoke all on public.deliveries, public.delivery_files, public.delivery_summary from anon, authenticated;
revoke all on function public.finish_delivery_zip(uuid, uuid[]), public.check_delivery_storage() from public, anon, authenticated;
grant select, insert, update, delete on public.deliveries, public.delivery_files to service_role;
grant select on public.delivery_summary to service_role;
grant execute on function public.finish_delivery_zip(uuid, uuid[]), public.check_delivery_storage() to service_role;
