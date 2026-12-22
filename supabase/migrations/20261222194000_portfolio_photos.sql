-- Fotos que Fran publica desde /admin. Solo accede el servidor de la web con
-- la clave secreta: RLS activo y sin políticas para anon ni authenticated.
create table public.portfolio_photos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  category text not null check (category in ('Preboda', 'Boda', 'Postboda')),
  area text not null check (char_length(area) between 2 and 60),
  venue text check (char_length(venue) <= 80),
  caption text check (char_length(caption) <= 140),
  created_at timestamptz not null default now()
);

create index portfolio_photos_created_at_idx on public.portfolio_photos (created_at desc);

alter table public.portfolio_photos enable row level security;
revoke all on public.portfolio_photos from anon, authenticated;
grant select, insert, delete on public.portfolio_photos to service_role;

-- Bucket público: las URLs no llevan token y el CDN las puede cachear.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760, array['image/jpeg']);
