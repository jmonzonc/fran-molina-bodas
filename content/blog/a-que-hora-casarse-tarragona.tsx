import type { BlogPost } from "@/lib/blog/types"
import { postPath } from "@/lib/blog/config"
import { ROUTES } from "@/lib/i18n/config"
import { A, DataTable, Source } from "@/components/blog/article-parts"

/**
 * Horas del día 15 de cada mes de 2027, calculadas con Astral (algoritmo de la
 * NOAA) para 41,12° N, 1,24° E. Luz dorada: sol por debajo de 6° de altura,
 * redondeada a 5 min. De un año a otro varían uno o dos minutos.
 */
const LIGHT = [
  ["Enero", "17:10", "17:50", "15:45"],
  ["Febrero", "17:50", "18:29", "16:30"],
  ["Marzo", "18:25", "19:01", "17:00"],
  ["Abril", "20:00", "20:34", "18:30"],
  ["Mayo", "20:25", "21:06", "19:00"],
  ["Junio", "20:50", "21:29", "19:30"],
  ["Julio", "20:45", "21:26", "19:30"],
  ["Agosto", "20:15", "20:54", "19:00"],
  ["Septiembre", "19:30", "20:05", "18:00"],
  ["Octubre", "18:40", "19:15", "17:15"],
  ["Noviembre", "16:55", "17:36", "15:30"],
  ["Diciembre", "16:45", "17:27", "15:30"],
]

export const horaCeremonia: BlogPost = {
  slug: "a-que-hora-casarse-tarragona",
  title: "A qué hora casarse en Tarragona: la puesta de sol mes a mes",
  metaTitle: "A qué hora casarse en Tarragona: puesta de sol mes a mes",
  description:
    "Tabla con la puesta de sol y la luz dorada en Tarragona de enero a diciembre, y la hora de ceremonia que os deja tiempo para las fotos de pareja.",
  topic: "Organizar el día",
  published: "2026-12-30",
  updated: "2026-12-30",
  image: {
    name: "hora-dorada-waikiki",
    alt: "Pareja de novios abrazada entre pinos con el sol bajo, junto a la platja Waikiki de Tarragona",
    position: "50% 60%",
  },
  answer: (
    <p>
      Para tener fotos de pareja con luz dorada, empezad la ceremonia unas dos horas antes de la puesta de sol. En
      Tarragona eso son las 19:30 en junio y julio, las 19:00 en mayo y agosto, las 18:00 a mediados de septiembre y las
      17:15 a mediados de octubre.
    </p>
  ),
  sections: [
    {
      id: "tabla",
      title: "Puesta de sol y hora de ceremonia en Tarragona, mes a mes",
      body: (
        <>
          <DataTable
            caption="Hora local, día 15 de cada mes, en la ciudad de Tarragona (2027)."
            head={["Mes", "Luz dorada desde", "Puesta de sol", "Ceremonia"]}
            rows={LIGHT}
          />
          <p>
            Dentro de un mismo mes la hora se mueve bastante. En septiembre el sol se pone unos 50 minutos más tarde el
            día 1 que el 30. Mirad vuestra fecha exacta en una tabla diaria como la de{" "}
            <Source href="https://www.gaisma.com/en/location/tarragona.html">Gaisma para Tarragona</Source>.
          </p>
          <p>
            El cambio de hora también cuenta. En 2027 los relojes se adelantan el 28 de marzo y se atrasan el 31 de
            octubre. Una boda el 30 de octubre tiene una hora más de tarde que otra el 6 de noviembre.
          </p>
        </>
      ),
    },
    {
      id: "dos-horas",
      title: "¿Por qué casarse dos horas antes de la puesta de sol?",
      body: (
        <>
          <p>
            La luz dorada es la que da el sol cuando está a menos de 6 grados sobre el horizonte. En Tarragona dura entre
            35 y 45 minutos, según la época. Las dos horas salen de sumar lo que pasa antes:
          </p>
          <ul>
            <li>
              <strong>Ceremonia:</strong> entre 45 y 60 minutos, según la{" "}
              <Source href="https://www.bodas.net/articulos/timing-boda-escaleta-plantilla-y-ejemplo-horario--c9953">
                escaleta de referencia de Bodas.net
              </Source>
              . Una civil corta puede quedarse en 20 o 30: entonces basta con hora y media.
            </li>
            <li><strong>Felicitaciones y foto de grupo:</strong> unos 20 minutos.</li>
            <li><strong>Fotos de pareja:</strong> los 40 minutos que quedan, con el cóctel ya en marcha.</li>
          </ul>
          <p>
            Si la ceremonia es religiosa y con misa, o el banquete está en otro sitio, sumad la diferencia y el trayecto.
            Una ceremonia en la Part Alta con cóctel en una masía del Camp de Tarragona pide adelantar la hora al menos lo
            que tarde el último coche en llegar.
          </p>
        </>
      ),
    },
    {
      id: "mar",
      title: "En la Costa Daurada el sol sale por el mar",
      body: (
        <>
          <p>
            La costa de Tarragona mira al sureste. El sol sale sobre el agua y, en temporada de bodas, se pone tierra
            adentro. En una ceremonia de tarde en la playa el mar queda iluminado de lado o de frente, con un azul más
            limpio. El sol baja por detrás de los pinos o de los edificios.
          </p>
          <p>
            Para ver el sol sobre el mar hay que madrugar: a mediados de junio sale a las 6:22 y a mediados de septiembre,
            a las 7:35. Es una hora poco realista el día de la boda y muy buena para una{" "}
            <A href={postPath("lugares-preboda-tarragona")}>sesión de preboda</A> o de postboda, con la playa vacía.
          </p>
        </>
      ),
    },
    {
      id: "lugar",
      title: "Lo que cambia según el lugar",
      body: (
        <ul>
          <li>
            <strong>Masía con montaña al oeste:</strong> el sol desaparece antes de la hora oficial. Id a la finca un mes
            antes a la misma hora y apuntad cuándo deja de dar en el jardín.
          </li>
          <li>
            <strong>Bosque o jardín con arboleda:</strong> la sombra permite hacer fotos mucho antes. Aquí una ceremonia a
            las 17:00 en julio funciona, siempre que los invitados también tengan sombra.
          </li>
          <li>
            <strong>Patio o claustro:</strong> con el sol alto, medio patio queda al sol y medio en sombra. Colocad el altar
            de manera que los dos estéis en la misma zona.
          </li>
          <li>
            <strong>Interior de iglesia:</strong> la hora importa menos para la ceremonia y más para la salida.
          </li>
        </ul>
      ),
    },
    {
      id: "invierno",
      title: "Bodas de noviembre a febrero",
      body: (
        <>
          <p>
            Con la puesta de sol entre las 17:30 y las 18:40 hay dos opciones que funcionan. La primera es una ceremonia a
            las 12:00 con banquete al mediodía: las fotos de pareja se hacen al terminar de comer, hacia las 16:45 en
            diciembre. La segunda es una ceremonia a las 15:30 y cóctel al anochecer.
          </p>
          <p>
            Una ceremonia a las 17:30 en diciembre ya es de noche. Si os gusta, pensad la iluminación del espacio como parte
            de la decoración, porque será la luz de todas las fotos.
          </p>
        </>
      ),
    },
    {
      id: "sin-dorada",
      title: "¿Y si la hora ya está cerrada?",
      body: (
        <>
          <p>
            Pasa a menudo con el ayuntamiento, la parroquia o la finca. Se arregla reservando 15 minutos durante el cóctel
            o entre platos para salir con el fotógrafo cuando baje el sol. Avisad a la finca para que cocina lo tenga
            previsto. En el{" "}
            <A href={postPath("cronograma-boda-hora-a-hora")}>cronograma de la boda hora a hora</A> está marcado ese hueco.
          </p>
          <p>
            Y si el día sale nublado, no perdéis las fotos: la nube reparte la luz y deja trabajar a cualquier hora.
            También podéis llevar el vestido a una{" "}
            <A href={`${ROUTES.es.services}#postboda`}>sesión de postboda</A> otro día.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "¿A qué hora se pone el sol en Tarragona en junio?",
      answer: (
        <>
          El 15 de junio de 2027 se pone a las 21:29 y la luz dorada empieza hacia las 20:50. Con la ceremonia a las 19:30
          llegáis a tiempo.
        </>
      ),
    },
    {
      question: "¿Cuánto dura la hora dorada?",
      answer: (
        <>
          En Tarragona, entre 35 y 45 minutos, contados desde que el sol baja de 6 grados sobre el horizonte hasta que se
          pone. El nombre engaña un poco: no llega a la hora.
        </>
      ),
    },
    {
      question: "¿A qué hora casarse en septiembre?",
      answer: (
        <>
          A las 18:00 si la boda es a mediados de mes, porque el sol se pone a las 20:05. La primera semana podéis empezar
          unos 15 minutos más tarde y la última conviene adelantar otros tantos.
        </>
      ),
    },
    {
      question: "¿Se pueden hacer las fotos de pareja antes de la ceremonia?",
      answer: (
        <>
          Sí. Ganáis media hora de cóctel y a cambio os veis antes del altar. En verano, a esa hora el sol está alto: buscad
          un sitio con sombra.
        </>
      ),
    },
  ],
  cta: {
    title: "¿Tenéis fecha y lugar?",
    text: "Enviadlos por WhatsApp y os decimos a qué hora se pone el sol ese día y cómo encajar las fotos de pareja.",
    label: "Consultar mi fecha",
    message: "Hola Fran, he leído el artículo sobre la hora de la ceremonia. Nos casamos el … en … y queremos cuadrar el horario con la luz.",
  },
  related: ["cronograma-boda-hora-a-hora", "lugares-preboda-tarragona"],
}
