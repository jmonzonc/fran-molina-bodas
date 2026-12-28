import type { BlogPost } from "@/lib/blog/types"
import { DELIVERABLES } from "@/lib/config"
import { postPath } from "@/lib/blog/config"
import { ROUTES } from "@/lib/i18n/config"
import { A, DataTable, Quote, Source } from "@/components/blog/article-parts"

export const cronogramaBoda: BlogPost = {
  slug: "cronograma-boda-hora-a-hora",
  title: "Cronograma de una boda de tarde, hora a hora",
  metaTitle: "Cronograma de boda hora a hora: ejemplo de boda de tarde",
  description:
    "Ejemplo de horario para una boda de tarde, de los preparativos al baile, con el tiempo que necesitan las fotos de familia y de pareja y dónde se pierden minutos.",
  topic: "Organizar el día",
  published: "2026-12-28",
  updated: "2026-12-28",
  image: {
    name: "pareja-bajo-el-velo",
    alt: "Pareja de novios frente a frente bajo el velo",
    position: "50% 35%",
  },
  answer: (
    <p>
      Una boda de tarde ocupa unas diez horas, desde los últimos preparativos hasta el primer rato de baile. Con ceremonia a
      las 18:00, el cóctel empieza hacia las 19:00, el banquete a las 21:00 y el baile a las 23:30. Reservad 20 minutos para
      las fotos de familia y otros 30 para las de pareja.
    </p>
  ),
  sections: [
    {
      id: "ejemplo",
      title: "Ejemplo: boda a mediados de septiembre en Tarragona",
      body: (
        <>
          <DataTable
            caption="Ceremonia civil y banquete en la misma finca. Ese día el sol se pone a las 20:05."
            head={["Hora", "Qué pasa", "Qué se fotografía"]}
            rows={[
              ["14:00", "Últimos preparativos", "Vestido, zapatos, anillos, papelería"],
              ["15:30", "Maquillaje terminado, os vestís", "El momento de abrochar el vestido o el nudo de la corbata"],
              ["16:45", "Listos los dos", "Retratos y familia más cercana"],
              ["17:30", "Llegan los invitados", "Saludos y detalles de la ceremonia"],
              ["18:00", "Ceremonia", "Entrada, votos, anillos, salida"],
              ["18:50", "Felicitaciones y foto de grupo", "Todos los invitados juntos, antes de que se dispersen"],
              ["19:00", "Empieza el cóctel", "Fotos de familia por grupos, 20 minutos"],
              ["19:30", "Seguís fuera del cóctel", "Pareja con luz dorada, 30 minutos"],
              ["20:00", "Volvéis al cóctel", "Vosotros con los invitados"],
              ["21:00", "Banquete", "Entrada, brindis, discursos, mesas"],
              ["23:15", "Tarta y vídeo, si lo hay", "Las caras durante la proyección"],
              ["23:30", "Primer baile", "Baile y ambiente"],
              ["00:00", "Fiesta", "Fin de una cobertura de diez horas"],
            ]}
          />
          <p>
            Las duraciones parten de la{" "}
            <Source href="https://www.bodas.net/articulos/timing-boda-escaleta-plantilla-y-ejemplo-horario--c9953">
              escaleta de Bodas.net
            </Source>{" "}
            (ceremonia de 45 a 60 minutos, cóctel de hora y media a dos horas, banquete de 2 a 2 horas y media). Una civil sin lecturas puede quedarse en 20 o 30 minutos. Para otro mes,
            moved todo el bloque según la <A href={postPath("a-que-hora-casarse-tarragona")}>puesta de sol en Tarragona</A>.
          </p>
        </>
      ),
    },
    {
      id: "retrasos",
      title: "¿Dónde se pierde el tiempo?",
      body: (
        <>
          <Quote
            text="…las bodas nunca van al minuto"
            author="Inés de la Fuente"
            source="Bodas.net"
            href="https://www.bodas.net/articulos/timing-boda-escaleta-plantilla-y-ejemplo-horario--c9953"
          />
          <p>
            El mismo artículo aconseja dejar entre 10 y 15 minutos libres entre un bloque y el siguiente. Estos cuatro momentos
            son los que se los comen:
          </p>
          <ul>
            <li>
              <strong>Peluquería y maquillaje.</strong> Pedid que la persona que se casa no sea la última. Si hay retraso, que lo
              absorba otra.
            </li>
            <li>
              <strong>Las felicitaciones.</strong> Con 120 invitados y 15 segundos cada uno son 30 minutos. Podéis saludar en el
              cóctel, mesa a mesa.
            </li>
            <li>
              <strong>Los traslados.</strong> Contad desde que sale el último coche, aparcar incluido.
            </li>
            <li>
              <strong>La entrada al banquete.</strong> Sentar a 100 personas lleva entre 15 y 20 minutos aunque el comedor esté
              listo.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "familia",
      title: "Fotos de familia en 20 minutos",
      body: (
        <>
          <p>
            Haced una lista de ocho a diez grupos, con nombres. A dos minutos por grupo salen en 20. Tres cosas ayudan mucho:
          </p>
          <ol>
            <li>Encargad a alguien que conozca a las dos familias que vaya llamando al grupo siguiente.</li>
            <li>Empezad por los grupos grandes y por los abuelos, y terminad con hermanos y padres.</li>
            <li>Avisad antes a quien sale en la lista de que no se vaya a la barra.</li>
          </ol>
          <p>El resto de fotos con amigos sale mejor durante el cóctel o en el baile, sin colocar a nadie.</p>
        </>
      ),
    },
    {
      id: "pareja",
      title: "Media hora para vosotros",
      body: (
        <p>
          Las fotos de pareja van en la última media hora de sol y sin salir de la finca, o a menos de cinco minutos. Así volvéis
          con tiempo de cóctel por delante. Si queréis hacerlas en la playa o en otro municipio, dejadlas para una{" "}
          <A href={`${ROUTES.es.services}#postboda`}>postboda</A>: el trayecto de ida y vuelta se come el cóctel entero.
        </p>
      ),
    },
    {
      id: "horas",
      title: "¿Cuántas horas de fotógrafo hacen falta?",
      body: (
        <>
          <p>
            Con diez horas entra todo el ejemplo de arriba. Con ocho hay que elegir entre los preparativos y el baile. Nuestra
            cobertura de boda es de {DELIVERABLES.coverageHours} horas o más. Si tenéis dos localizaciones o una comida larga,
            comprobad la hora de salida con quien contratéis y añadidla a las{" "}
            <A href={postPath("presupuesto-fotografo-boda-preguntas")}>preguntas para el presupuesto</A>.
          </p>
          <p>
            Cuando el horario esté cerrado, enviad la misma versión a la finca, al fotógrafo, a la música y a la persona que
            coordine. Con un teléfono de contacto que no sea el vuestro.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "¿Cuánto dura una ceremonia civil?",
      answer: (
        <>
          Entre 20 y 30 minutos si es sencilla, según Bodas.net. Con lecturas, votos y música se acerca a los 50 minutos del
          ejemplo. Una religiosa va de 45 a 60.
        </>
      ),
    },
    {
      question: "¿A qué hora hay que citar a los invitados?",
      answer: (
        <>
          Media hora antes de la ceremonia. Con ceremonia a las 18:00, poned las 17:30 en la invitación: da tiempo a aparcar,
          saludar y sentarse.
        </>
      ),
    },
    {
      question: "¿Cuándo se hacen las fotos de pareja?",
      answer: (
        <>
          En la última media hora de sol, con el cóctel empezado. En el ejemplo de septiembre, de 19:30 a 20:00.
        </>
      ),
    },
    {
      question: "¿A qué hora empieza el baile?",
      answer: (
        <>
          Unas cinco horas y media después de la ceremonia: hacia las 23:30 si os casáis a las 18:00. Preguntad a la finca hasta
          qué hora deja poner música antes de cerrar el horario.
        </>
      ),
    },
  ],
  cta: {
    title: "¿Queréis que miremos vuestro horario?",
    text: "Mandadnos la hora de la ceremonia y el lugar, y os decimos si las fotos caben con calma.",
    label: "Enviar el horario",
    message: "Hola Fran, os paso el horario de nuestra boda para ver si encajan las fotos. Fecha: … Lugar: … Ceremonia a las …",
  },
  related: ["a-que-hora-casarse-tarragona", "same-day-edit-boda"],
}
