import type { BlogPost } from "@/lib/blog/types"
import { ATOMIC_PRICES, BODA_COMPLETA, DELIVERABLES, PACK_COMPLETO } from "@/lib/config"
import { postPath } from "@/lib/blog/config"
import { formatEUR, formatEURProse } from "@/lib/format"
import { ROUTES } from "@/lib/i18n/config"
import { A, DataTable, Source } from "@/components/blog/article-parts"

const VAT = 0.21
const priceRow = (name: string, amount: number) => [name, formatEUR(amount), formatEUR(amount * (1 + VAT))]

export const presupuestoFotografo: BlogPost = {
  slug: "presupuesto-fotografo-boda-preguntas",
  title: "Presupuesto del fotógrafo de boda: diez preguntas antes de firmar",
  metaTitle: "Presupuesto de fotógrafo de boda: 10 preguntas clave",
  description:
    "Cómo comparar presupuestos de fotografía y vídeo de boda: IVA, horas, número de fotos, plazos, señal y derechos de imagen. Con nuestras respuestas y precios.",
  topic: "Contratar",
  published: "2026-12-28",
  updated: "2026-12-28",
  image: {
    name: "votos-el-rourell",
    alt: "Novio leyendo sus votos con un micrófono mientras la novia ríe con el ramo en la mano, en El Rourell",
    position: "50% 30%",
  },
  answer: (
    <p>
      Dos presupuestos de fotografía de boda solo se pueden comparar si dicen lo mismo en cinco puntos: precio con IVA, horas
      de cobertura, fotos editadas que se entregan, plazo de entrega y desplazamiento. Pedidlo por escrito antes de hablar de
      estilo o de descuentos.
    </p>
  ),
  sections: [
    {
      id: "preguntas",
      title: "Las diez preguntas",
      body: (
        <>
          <ol>
            <li>
              <strong>¿El precio lleva IVA?</strong> En fotografía es el 21 %. En una factura de 2.000 € son 420 € de
              diferencia.
            </li>
            <li>
              <strong>¿Cuántas horas cubre y desde cuándo se cuentan?</strong> «Día completo» puede ser de ocho o de doce
              horas. Preguntad también cuánto vale la hora extra.
            </li>
            <li>
              <strong>¿Quién viene?</strong> Nombre de la persona que hará las fotos y si hay un segundo fotógrafo. Si va
              vídeo, cuántas personas son en total.
            </li>
            <li>
              <strong>¿Cuántas fotos editadas se entregan?</strong> Editadas, no disparadas. Y si están en alta resolución y
              sin marca de agua.
            </li>
            <li>
              <strong>¿Cuándo llegan?</strong> Un plazo en semanas, por separado para fotos y vídeo.
            </li>
            <li>
              <strong>¿Cómo se entregan y hasta cuándo se pueden descargar?</strong> Las galerías online suelen caducar.
            </li>
            <li>
              <strong>¿El desplazamiento está incluido?</strong> Con el nombre de la finca delante, no en general.
            </li>
            <li>
              <strong>¿Qué señal se paga y qué pasa si cambia la fecha?</strong> Las condiciones de cambio y de cancelación,
              en el contrato.
            </li>
            <li>
              <strong>¿Qué ocurre si el fotógrafo enferma?</strong> Quién le sustituye y si podéis ver su trabajo.
            </li>
            <li>
              <strong>¿Se publicarán vuestras fotos?</strong> En la web o en Instagram, solo con vuestro permiso. Podéis decir
              que no, o autorizar unas sí y otras no.
            </li>
          </ol>
          <p>
            Pedid además una boda entera, de principio a fin. Una selección de treinta fotos de treinta bodas no dice cómo
            resuelven un comedor oscuro o una ceremonia a pleno sol.
          </p>
        </>
      ),
    },
    {
      id: "respuestas",
      title: "Lo que respondemos nosotros",
      body: (
        <>
          <DataTable
            caption="Condiciones publicadas en nuestra web, diciembre de 2026."
            head={["Punto", "Boda con Fran Momarch"]}
            rows={[
              ["Cobertura", `${DELIVERABLES.coverageHours} horas o más, de los preparativos al baile`],
              ["Fotos", `Más de ${DELIVERABLES.photosWedding} editadas, en color y blanco y negro`],
              ["Primer avance", `Entre 30 y 50 fotos en ${DELIVERABLES.previewHours} horas`],
              ["Galería completa", `Entre ${DELIVERABLES.galleryWeeksMin} y ${DELIVERABLES.galleryWeeksMax} semanas`],
              ["Vídeo", "Entre 8 y 12 semanas, según la temporada"],
              ["Entrega", "Galería online privada con descarga en alta resolución"],
              ["Desplazamiento", "Incluido en las provincias de Tarragona, Barcelona y Girona"],
              ["Reserva", `Contrato y señal del ${DELIVERABLES.depositPercent} %`],
            ]}
          />
          <p>
            Del segundo fotógrafo, la sustitución por enfermedad y los cambios de fecha hablamos con cada pareja: preguntadlo
            y pedid que conste en el contrato.
          </p>
        </>
      ),
    },
    {
      id: "iva",
      title: "Precios con y sin IVA",
      body: (
        <>
          <p>
            Nuestros <A href="/#precios">precios publicados</A> son sin IVA. Para compararlos con un presupuesto que ya lo
            incluye, usad la última columna. La{" "}
            <Source href="https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555">ley de consumidores</Source> obliga a
            informar del precio total, con impuestos, antes de contratar (artículo 60.2.c).
          </p>
          <DataTable
            caption="Precio de partida de cada servicio."
            head={["Servicio", "Sin IVA", "Con IVA (21 %)"]}
            rows={[
              priceRow("Boda, solo foto", ATOMIC_PRICES.bodaFoto),
              priceRow("Boda, solo vídeo", ATOMIC_PRICES.bodaVideo),
              priceRow("Boda Completa, foto y vídeo", BODA_COMPLETA.priceNumeric),
              priceRow("Same Day Edit", ATOMIC_PRICES.sameDayEdit),
              priceRow("Preboda o postboda", ATOMIC_PRICES.preboda),
              priceRow("Pack Completo", PACK_COMPLETO.priceNumeric),
            ]}
          />
        </>
      ),
    },
    {
      id: "juntos",
      title: "Foto y vídeo: ¿juntos o por separado?",
      body: (
        <>
          <p>
            Contratar foto y vídeo al mismo equipo reduce el precio y evita que dos profesionales que no se conocen compitan
            por el mismo sitio en la ceremonia. En nuestro caso son {formatEURProse(BODA_COMPLETA.priceNumeric)} en lugar de{" "}
            {formatEURProse(BODA_COMPLETA.individualTotal)}, {BODA_COMPLETA.savingsLabel} menos.
          </p>
          <p>
            Por separado tiene sentido si ya habéis elegido a un videógrafo que os encanta. En ese caso, presentadlos por
            correo unas semanas antes para que acuerden posiciones, horarios y quién pone el micrófono.
          </p>
        </>
      ),
    },
    {
      id: "senales",
      title: "Cuándo seguir buscando",
      body: (
        <ul>
          <li>El presupuesto es una cifra en un mensaje, sin horas ni número de fotos.</li>
          <li>No hay contrato, o lo hay y no dice qué pasa si se cancela.</li>
          <li>Solo enseña fotos sueltas y evita mandaros un reportaje completo.</li>
          <li>Las opiniones que cita no están en ninguna plataforma donde podáis leerlas.</li>
          <li>Os mete prisa para pagar hoy.</li>
        </ul>
      ),
    },
    {
      id: "cuando",
      title: "¿Cuándo pedir presupuesto?",
      body: (
        <p>
          Entre {DELIVERABLES.bookingMonthsMin} y {DELIVERABLES.bookingMonthsMax} meses antes, en cuanto tengáis fecha y lugar.
          Los sábados de mayo a octubre son los primeros que se ocupan. Con la hora de la ceremonia decidida el presupuesto
          sale más ajustado; si aún no la tenéis, empezad por{" "}
          <A href={postPath("a-que-hora-casarse-tarragona")}>a qué hora casarse en Tarragona</A>. Todo lo que incluye cada opción
          está en la página de <A href={ROUTES.es.services}>servicios</A>.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "¿Cuánto cuesta un fotógrafo de boda en Tarragona?",
      answer: (
        <>
          Nosotros partimos de {formatEURProse(ATOMIC_PRICES.bodaFoto)} sin IVA para solo foto y de{" "}
          {formatEURProse(BODA_COMPLETA.priceNumeric)} para foto y vídeo. El detalle está en la página de{" "}
          <A href={ROUTES.es.tarragona}>fotógrafo de bodas en Tarragona</A>.
        </>
      ),
    },
    {
      question: "¿Cuántas fotos se entregan de una boda?",
      answer: (
        <>
          En nuestro caso, más de {DELIVERABLES.photosWedding} editadas para una cobertura de {DELIVERABLES.coverageHours} horas o
          más. Son unas {Math.round(DELIVERABLES.photosWedding / DELIVERABLES.coverageHours)} por hora.
        </>
      ),
    },
    {
      question: "¿Cuánto se paga de señal?",
      answer: (
        <>
          La nuestra es del {DELIVERABLES.depositPercent} %. En una Boda Completa de {formatEURProse(BODA_COMPLETA.priceNumeric)} son{" "}
          {formatEURProse((BODA_COMPLETA.priceNumeric * DELIVERABLES.depositPercent) / 100)}, sin IVA.
        </>
      ),
    },
    {
      question: "¿Cuánto tardan en llegar las fotos?",
      answer: (
        <>
          Las primeras, entre 30 y 50, en {DELIVERABLES.previewHours} horas. La galería completa, entre {DELIVERABLES.galleryWeeksMin} y{" "}
          {DELIVERABLES.galleryWeeksMax} semanas.
        </>
      ),
    },
  ],
  cta: {
    title: "Pedid el presupuesto con las diez respuestas",
    text: "Decidnos fecha, lugar y si queréis foto, vídeo o las dos cosas.",
    label: "Pedir presupuesto",
    message: "Hola Fran, queremos presupuesto para nuestra boda. Fecha: … Lugar: … Nos interesa: foto / vídeo / las dos cosas.",
  },
  related: ["cronograma-boda-hora-a-hora", "same-day-edit-boda"],
}
