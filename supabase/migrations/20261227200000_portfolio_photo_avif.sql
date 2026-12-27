-- Las copias pasan de WebP a AVIF, que pesa la mitad: se vuelven a preparar al abrir /admin.
update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/avif'] where id = 'portfolio';

update public.portfolio_photos set resized = false;
