import { LOCATIONS } from "@/lib/location-registry"
import { LocationPage, locationMetadata } from "@/components/pages/location-page"

export const metadata = locationMetadata(LOCATIONS.ca.tarragona)

export default function Page() {
  return <LocationPage data={LOCATIONS.ca.tarragona} />
}
