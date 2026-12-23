import { cta } from "@/lib/cta"

/** Franja nueva de la maqueta: la identidad en una pieza física, el álbum. */
export function AlbumBand() {
  return (
    <section className="album-band sobre-oscuro relative overflow-hidden bg-noche" aria-label="Álbum de boda">
      <img src="./m/album.jpg" alt="Álbum de boda en lino con el monograma estampado, simulación" loading="lazy" className="album-foto" />
      <div className="album-texto">
        <h2 className="font-serif text-h2 leading-heading text-white">Un álbum para toda la vida</h2>
        <p className="mt-5 max-w-[38ch] leading-relaxed text-white/80">¿Queréis un álbum impreso? Lo añadimos como extra, con presupuesto aparte.</p>
        <a href="#contacto" className={`${cta({ size: "lg" })} mt-9`}>Consultar</a>
      </div>
    </section>
  )
}
