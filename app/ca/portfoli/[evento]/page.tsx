import { EventPage, eventMetadata, eventParams, type EventPageProps } from "@/components/pages/event-page"

export const generateStaticParams = eventParams

export const generateMetadata = (props: EventPageProps) => eventMetadata("ca", props)

export default function Page(props: EventPageProps) {
  return <EventPage lang="ca" {...props} />
}
