-- Versión de las copias de cada foto (COPIES_VERSION en lib/photo-sizes.ts); 0 sin copias.
-- Sustituye a resized, que se mantiene por si hay que volver a la versión anterior de la web.
alter table public.portfolio_photos add column copies smallint not null default 0;

update public.portfolio_photos set copies = 1 where resized;
