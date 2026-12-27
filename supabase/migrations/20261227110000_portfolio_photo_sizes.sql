-- Copias WebP de cada foto en varios anchos (bucket portfolio, carpeta v/),
-- para no generarlas en cada visita. Con false, la web usa el optimizador.
alter table public.portfolio_photos add column resized boolean not null default false;

update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/webp'] where id = 'portfolio';
