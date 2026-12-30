import type { BlogPost } from "@/lib/blog/types"
import { ATOMIC_PRICES, BODA_COMPLETA, DELIVERABLES, PACK_COMPLETO } from "@/lib/config"
import { postPath } from "@/lib/blog/config"
import { formatEUR, formatEURProse } from "@/lib/format"
import { ROUTES } from "@/lib/i18n/config"
import { VIDEO_IDS } from "@/lib/locations"
import { A, DataTable, Quote } from "@/components/blog/article-parts"
import { YouTubeFacade } from "@/components/youtube-facade"

const { highlightMinutesMin: MIN, highlightMinutesMax: MAX } = DELIVERABLES

export const sameDayEdit: BlogPost = {
  slug: "same-day-edit-boda",
  title: "Same Day Edit: el vídeo de la boda que se ve en el banquete",
  metaTitle: "Same Day Edit de boda: qué es, qué necesita y precio",
  description: `Qué es un Same Day Edit, qué sale en el vídeo, qué tiene que tener la finca para proyectarlo y cuánto cuesta añadirlo. Desde ${formatEURProse(ATOMIC_PRICES.sameDayEdit)}, con un ejemplo real.`,
  topic: "Vídeo",
  published: "2026-12-30",
  updated: "2026-12-30",
  image: {
    name: "fotograma-video-boda",
    alt: "Primer plano de una pareja de novios frente a frente, fotograma de un vídeo de boda",
    position: "50% 40%",
  },
  answer: (
    <p>
      Un Same Day Edit es un vídeo corto de la boda que se graba, se monta y se proyecta el mismo día, normalmente al final del
      banquete. El nuestro dura entre {MIN} y {MAX} minutos, recoge los preparativos y la ceremonia, y cuesta{" "}
      {formatEURProse(ATOMIC_PRICES.sameDayEdit)} sin IVA.
    </p>
  ),
  sections: [
    {
      id: "ejemplo",
      title: "Un ejemplo real, en vídeo",
      body: (
        <div className="my-6">
          <YouTubeFacade videoId={VIDEO_IDS.sde} title="Same Day Edit de boda" id="video-same-day-edit" label="Ver el vídeo" />
          <p className="mt-4 text-sm">Same Day Edit montado durante la boda y proyectado esa misma noche.</p>
        </div>
      ),
    },
    {
      id: "contenido",
      title: "Qué sale en un Same Day Edit y qué queda fuera",
      body: (
        <>
          <p>
            Sale lo que ha pasado hasta que empieza el montaje: el vestido, los nervios de la mañana, la llegada, los votos, la
            salida. El baile y buena parte del banquete quedan para el resumen y la película, que se entregan semanas después.
          </p>
          <p>
            Por eso el horario importa. Cuanto antes sea la ceremonia, más margen hay para montar. En una boda de tarde con
            ceremonia a las 18:00 y proyección a las 23:15 el equipo dispone del cóctel y la cena. En una boda de mediodía, la
            proyección suele ir con los cafés. Aquí tenéis un{" "}
            <A href={postPath("cronograma-boda-hora-a-hora")}>cronograma de ejemplo</A>.
          </p>
        </>
      ),
    },
    {
      id: "finca",
      title: "¿Qué tiene que tener la finca?",
      body: (
        <>
          <p>Preguntad estas cuatro cosas en la visita, o poned en contacto a la finca con quien haga el vídeo:</p>
          <ul>
            <li><strong>Pantalla y proyector,</strong> o una pared lisa y clara. Si no hay, quién lo alquila y a qué precio.</li>
            <li><strong>Sonido en el comedor,</strong> no solo en la zona de baile. Un vídeo de votos sin audio pierde la mitad.</li>
            <li><strong>Oscuridad.</strong> Al aire libre no se ve nada hasta que cae la noche: en julio, en Tarragona, hacia las 22:00.</li>
            <li><strong>Una mesa con enchufe</strong> en una sala tranquila, para montar.</li>
          </ul>
          <p>
            Pedid una prueba de imagen y sonido antes de que entren los invitados. Y decidid quién da la señal para apagar las
            luces: suele ser el maître.
          </p>
        </>
      ),
    },
    {
      id: "precio",
      title: "¿Cuánto cuesta un Same Day Edit?",
      body: (
        <>
          <p>Se añade a cualquier cobertura de vídeo. Estas son las combinaciones con nuestros precios:</p>
          <DataTable
            caption="Precios de partida, sin IVA."
            head={["Combinación", "Precio"]}
            rows={[
              ["Vídeo de boda + Same Day Edit", formatEUR(ATOMIC_PRICES.bodaVideo + ATOMIC_PRICES.sameDayEdit)],
              ["Boda Completa (foto y vídeo) + Same Day Edit", formatEUR(BODA_COMPLETA.priceNumeric + ATOMIC_PRICES.sameDayEdit)],
              ["Pack Completo: lo anterior, más preboda y postboda", PACK_COMPLETO.price],
            ]}
          />
          <p>
            Entre la segunda opción y el Pack Completo hay{" "}
            {formatEURProse(PACK_COMPLETO.priceNumeric - BODA_COMPLETA.priceNumeric - ATOMIC_PRICES.sameDayEdit)}, con dos sesiones de fotos más.
          </p>
        </>
      ),
    },
    {
      id: "diferencia",
      title: "Same Day Edit, resumen y película",
      body: (
        <DataTable
          caption="Las tres piezas de vídeo de una boda."
          head={["Pieza", "Duración", "Cuándo se ve"]}
          rows={[
            ["Same Day Edit", `${MIN}-${MAX} minutos`, "La misma noche, en el banquete"],
            ["Resumen (highlight)", `${MIN}-${MAX} minutos`, "Entre 8 y 12 semanas después"],
            ["Película", "Se acuerda antes; incluye votos y discursos completos", "Entre 8 y 12 semanas después"],
          ]}
        />
      ),
    },
    {
      id: "merece",
      title: "¿Cuándo merece la pena y cuándo no?",
      body: (
        <>
          <p>
            Funciona cuando hay un momento del banquete en el que todo el mundo está sentado y mirando al mismo sitio. También
            cuando hay invitados que no pudieron llegar a la ceremonia.
          </p>
          <p>
            Es mejor gastar ese dinero en otra cosa si la cena es de pie o si la terraza no se oscurece a tiempo. También si ya tenéis
            tres discursos y dos sorpresas para la misma media hora.
          </p>
          <Quote
            text="Para preparar el same day edit de boda harán falta dos profesionales de la imagen"
            author="Anna Llopis"
            source="Bodas.net"
            href="https://www.bodas.net/articulos/same-day-edit--c1816"
          />
          <p>Uno sigue grabando mientras el otro monta. Preguntad cómo lo organiza quien contratéis.</p>
          <p>
            Toda la información está en <A href={`${ROUTES.es.services}#same-day-edit`}>Same Day Edit</A> y en la página de{" "}
            <A href={ROUTES.es.videoTarragona}>vídeo de bodas en Tarragona</A>.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "¿Cuánto dura un Same Day Edit?",
      answer: (
        <>
          El nuestro, entre {MIN} y {MAX} minutos. Bodas.net habla de 5 a 10, así que preguntad cuánto
          dura el que os ofrecen.
        </>
      ),
    },
    {
      question: "¿Se puede contratar sin el vídeo de boda?",
      answer: (
        <>
          No. Se monta con lo que graba el equipo de vídeo durante el día, así que se añade a una cobertura de vídeo o al Pack
          Completo.
        </>
      ),
    },
    {
      question: "¿En qué momento se proyecta?",
      answer: (
        <>
          Al final del banquete, antes del baile. En una boda con ceremonia a las 18:00, hacia las 23:15.
        </>
      ),
    },
    {
      question: "¿Sustituye al resumen de la boda?",
      answer: (
        <>
          No. El Same Day Edit se queda en la ceremonia y el cóctel. El resumen incluye también la fiesta y llega entre 8 y 12
          semanas después.
        </>
      ),
    },
  ],
  cta: {
    title: "¿Vuestra finca sirve para proyectarlo?",
    text: "Decidnos cuál es y a qué hora es la cena, y lo miramos con vosotros.",
    label: "Preguntar por el Same Day Edit",
    message: "Hola Fran, nos interesa el Same Day Edit. Nos casamos en … el … y la cena empieza a las …",
  },
  related: ["cronograma-boda-hora-a-hora", "presupuesto-fotografo-boda-preguntas"],
}
