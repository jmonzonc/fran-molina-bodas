import type { BlogPost } from "@/lib/blog/types"
import { ATOMIC_PRICES, DELIVERABLES } from "@/lib/config"
import { postPath } from "@/lib/blog/config"
import { formatEURProse } from "@/lib/format"
import { ROUTES } from "@/lib/i18n/config"
import { A, DataTable, Figure, Source } from "@/components/blog/article-parts"

const PORTFOLIO = ROUTES.es.portfolio

export const lugaresPreboda: BlogPost = {
  slug: "lugares-preboda-tarragona",
  title: "Dónde hacer la preboda en Tarragona: siete lugares y sus permisos",
  metaTitle: "Preboda en Tarragona: 7 lugares para las fotos y permisos",
  description:
    "Platja Llarga, Bosc de la Marquesa, Part Alta, Torredembarra, Priorat… Acceso, mejor hora y qué permisos piden para una sesión de fotos en Tarragona.",
  topic: "Preboda",
  published: "2026-12-30",
  updated: "2026-12-30",
  image: {
    name: "preboda-torredembarra",
    alt: "Pareja paseando de la mano por una pasarela de madera en la playa de Torredembarra durante su preboda",
    position: "50% 60%",
  },
  answer: (
    <p>
      Para mar y pinos en una misma sesión, el tramo entre la platja Llarga y el Bosc de la Marquesa. Para piedra y calles,
      la Part Alta de Tarragona. Para viñedo, el Priorat. En vía pública, el Ayuntamiento de Tarragona tiene un trámite
      gratuito para sesiones de fotos con equipos de hasta quince personas.
    </p>
  ),
  sections: [
    {
      id: "comparativa",
      title: "Los siete lugares, comparados",
      body: (
        <DataTable
          stacked
          caption="Lugares para una sesión de pareja en la provincia de Tarragona."
          head={["Lugar", "Qué da en las fotos", "Mejor momento", "A tener en cuenta"]}
          rows={[
            ["Platja Llarga", "Arena abierta y horizonte limpio", "Amanecer o última hora", "En verano, solo a primera hora hay poca gente"],
            ["Bosc de la Marquesa", "Pinos y acantilado sobre el mar", "Última hora de la tarde", "Finca privada y espacio protegido"],
            ["Cala Fonda (Waikiki)", "Cala cerrada, roca dorada", "Última hora", "15-20 minutos a pie; zona nudista"],
            ["Part Alta y muralla", "Piedra, arcos y calles estrechas", "Primera hora", "Turismo desde media mañana"],
            ["Balcó del Mediterrani", "Mirador sobre el mar y el Anfiteatro", "Primera hora", "Muy transitado por la tarde"],
            ["Playa de Torredembarra", "Pasarela de madera, cañas y dunas", "Última hora", "No se pisan las dunas"],
            ["Priorat", "Viñedo en terrazas y pueblos de piedra", "Octubre, última hora", "Pedir permiso a la bodega"],
          ]}
        />
      ),
    },
    {
      id: "mar",
      title: "Mar y pinos: platja Llarga, Bosc de la Marquesa y Cala Fonda",
      body: (
        <>
          <p>
            La platja Llarga mide casi tres kilómetros y es{" "}
            <Source href="https://costadaurada.info/en/node/13742">la más larga de Tarragona</Source>. Tiene aparcamiento y
            se llega también por el camino de ronda, lo que ayuda si lleváis cambio de ropa.
          </p>
          <p>
            Hacia el este empieza el Bosc de la Marquesa. Es una finca privada incluida desde el año 2000 en el{" "}
            <Source href="https://www.diaridetarragona.com/tarragona/152674/caridad-barraquer-la-mujer-que-salvo-el-bosc-de-la-marquesa-del-ladrillo-20220109-0006-mjdt202201090006.html">
              Pla d&apos;Espais d&apos;Interès Natural de Catalunya
            </Source>
            : se va por los senderos, sin montar decorados y sin dejar nada.
          </p>
          <p>
            A Cala Fonda, que casi todo el mundo llama Waikiki, solo se llega andando:{" "}
            <Source href="https://www.diarimes.com/es/tarragona/260701/cala-virgen-tarragona-llegar-caminando-bosque_226016.html">
              entre 15 y 20 minutos por el bosque
            </Source>
            , sin duchas, lavabos ni bar. Llevad calzado cómodo para el camino, agua y una linterna para volver si os quedáis
            hasta la puesta de sol. Es una cala frecuentada por nudistas; fuera del verano hay mucha menos gente.
          </p>
          <Figure
            name="postboda-bosc-marquesa"
            alt="Pareja abrazada junto a un pino con el acantilado y el mar detrás, en el Bosc de la Marquesa"
            caption={<>Postboda en el Bosc de la Marquesa. Hay más fotos de esta costa en el <A href={PORTFOLIO}>portfolio</A>.</>}
          />
        </>
      ),
    },
    {
      id: "ciudad",
      title: "Ciudad: Part Alta y Balcó del Mediterrani",
      body: (
        <>
          <p>
            La Part Alta concentra la muralla, la Catedral y calles donde la sombra dura casi todo el día. Eso permite
            hacer fotos a horas en las que la playa no funciona. El mejor momento es entre semana y antes de las 10:00.
          </p>
          <p>
            El Balcó del Mediterrani está a cinco minutos andando y da el contraste: horizonte abierto y el Anfiteatro
            debajo. El interior del Anfiteatro es un recinto municipal con horario y entrada, así que conviene contar con
            él solo si lo habéis hablado antes con el Ayuntamiento.
          </p>
        </>
      ),
    },
    {
      id: "fuera",
      title: "Fuera de la ciudad: Torredembarra y el Priorat",
      body: (
        <>
          <p>
            En Torredembarra, la pasarela de madera cruza la zona de dunas y cañas. Con el sol bajo, el cañizo hace de fondo
            cálido sin necesidad de pisar la arena. Es una sesión cómoda para embarazadas o para quien lleva niños.
          </p>
          <p>
            El Priorat cambia con el mes: verde en junio, rojo y ocre entre mediados de octubre y principios de noviembre.
            Los viñedos son propiedad privada. Lo habitual es escribir a la bodega, decir día, hora y cuántas personas vais, y
            evitar los días de vendimia.
          </p>
        </>
      ),
    },
    {
      id: "permisos",
      title: "¿Hace falta permiso para una sesión de fotos en Tarragona?",
      body: (
        <>
          <p>
            El Ayuntamiento lo gestiona a través de la Tarragona Film Office. Hay{" "}
            <Source href="https://www.tarragona.cat/film-office/tramites/comunicacion-de-rodaje-o-sesion-fotografica-para-equipos-reducidos-permiso-gratuito?set_language=es">
              una comunicación gratuita para equipos pequeños
            </Source>{" "}
            que cubre la vía pública y los recintos municipales en horario de apertura, con estas condiciones:
          </p>
          <ul>
            <li>Quince personas como máximo, entre equipo técnico y artístico.</li>
            <li>Dos trípodes con cámara como máximo.</li>
            <li>Sin cortar el tráfico ni el paso de peatones o visitantes.</li>
          </ul>
          <p>
            La Film Office pide contactar antes con ellos. La página no menciona las sesiones de boda de forma expresa, y las{" "}
            <Source href="https://tarragona.cat/film-office/procedures/filming-or-photography-permit-application">
              playas se consultan aparte
            </Source>{" "}
            porque no son terreno municipal. Un correo a filmoffice@tarragona.cat con fecha, hora y lugar despeja las dos
            dudas. Las{" "}
            <Source href="https://www.tarragona.cat/film-office/resources/fees">tarifas que publican</Source> son para
            publicidad comercial.
          </p>
          <p>
            Para el resto de municipios la norma cambia: preguntad en el ayuntamiento de cada uno. Consultado en diciembre de
            2026.
          </p>
        </>
      ),
    },
    {
      id: "preparar",
      title: "Cuándo hacer la preboda y qué llevar",
      body: (
        <>
          <p>
            Entre tres y seis meses antes de la boda da tiempo a usar las fotos en las invitaciones o en la web de la boda.
            Para la hora, mirad la{" "}
            <A href={postPath("a-que-hora-casarse-tarragona")}>tabla de puestas de sol en Tarragona</A> y quedad hora y media
            antes.
          </p>
          <ul>
            <li>Dos conjuntos: uno que os pondríais cualquier domingo y otro más arreglado.</li>
            <li>Colores lisos y tonos que se lleven bien entre los dos. Los estampados pequeños distraen.</li>
            <li>Zapatos para caminar, aunque luego os los cambiéis.</li>
            <li>Agua, peine y algo de abrigo: en la costa refresca al ponerse el sol.</li>
          </ul>
          <p>
            Nuestra <A href={`${ROUTES.es.services}#preboda`}>sesión de preboda</A> dura entre 2 y 3 horas, incluye más de{" "}
            {DELIVERABLES.photosSession} fotos editadas y cuesta {formatEURProse(ATOMIC_PRICES.preboda)} sin IVA. En la
            provincia de Tarragona no se cobra desplazamiento.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "¿Cuánto cuesta una sesión de preboda?",
      answer: (
        <>
          La nuestra, {formatEURProse(ATOMIC_PRICES.preboda)} sin IVA. Son entre 2 y 3 horas y más de{" "}
          {DELIVERABLES.photosSession} fotos editadas, en galería privada descargable.
        </>
      ),
    },
    {
      question: "¿Qué diferencia hay entre preboda y postboda?",
      answer: (
        <>
          La preboda se hace meses antes, con vuestra ropa. La postboda, después de la boda, con el vestido y el traje, y sin
          invitados esperando.
        </>
      ),
    },
    {
      question: "¿Cuántos lugares caben en una sesión?",
      answer: (
        <>
          Dos, si están cerca. La platja Llarga y el Bosc de la Marquesa van seguidos, y de la Part Alta al Balcó del
          Mediterrani hay cinco minutos andando.
        </>
      ),
    },
    {
      question: "¿Qué mes es mejor para la preboda?",
      answer: (
        <>
          Mayo, junio y septiembre para la costa, con tardes largas y menos gente que en agosto. Para el viñedo del Priorat,
          de mediados de octubre a principios de noviembre.
        </>
      ),
    },
  ],
  cta: {
    title: "¿Dudáis entre dos lugares?",
    text: "Contadnos qué os gusta y en qué mes la queréis hacer. Os proponemos sitio y hora.",
    label: "Hablar de la preboda",
    message: "Hola Fran, he leído el artículo de lugares para la preboda en Tarragona. Nos gustaría hacer la sesión en …",
  },
  related: ["a-que-hora-casarse-tarragona", "presupuesto-fotografo-boda-preguntas"],
}
