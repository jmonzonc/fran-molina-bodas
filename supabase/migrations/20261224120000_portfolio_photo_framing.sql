-- Encuadre de cada foto: proporción (ancho / alto) y punto que no debe quedar
-- cortado, en fracciones de la imagen: {"ratio": 1.5, "x": 0.5, "y": 0.2}
-- Sin valor, la web usa un encuadre general. Lo rellena el panel /admin.
alter table public.portfolio_photos add column framing jsonb;
