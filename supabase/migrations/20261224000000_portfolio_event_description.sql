-- Frase descriptiva de cada evento. Es lo que se traduce: {"description": {"ca": "…", "en": "…"}}
-- Los nombres de sitios se escriben igual en los tres idiomas.
alter table public.portfolio_events add column description text;

-- Los eventos que ya enseñaban el texto de su portada parten de esa frase.
update public.portfolio_events event
set description = cover.caption,
    translations = nullif(jsonb_strip_nulls(jsonb_build_object('description', cover.translations -> 'caption')), '{}'::jsonb)
from (
  select distinct on (photo.event_id) photo.event_id, photo.caption, photo.translations
  from public.portfolio_photos photo
  join public.portfolio_events owner on owner.id = photo.event_id
  where photo.visible
  order by photo.event_id, (photo.id = owner.cover_id) desc nulls last, photo.created_at desc
) cover
where cover.event_id = event.id and cover.caption is not null;

update public.portfolio_events set translations = null where description is null;
