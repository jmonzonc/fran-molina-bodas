import { makePreviews } from "@/lib/photo-previews"

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<File>) => void) | null
  postMessage: (message: unknown) => void
}

scope.onmessage = ({ data }) => {
  makePreviews(data).then(
    (previews) => scope.postMessage(previews),
    () => scope.postMessage(null),
  )
}
