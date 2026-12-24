import type { InferenceSession } from "onnxruntime-web/wasm"

import type { Framing } from "@/lib/framing"

/** Lado de entrada del modelo YuNet. */
const SIDE = 640
const MIN_SCORE = 0.6
const MAX_OVERLAP = 0.3
/** Las caras más pequeñas que esta parte de la mayor son gente del fondo. */
const MAIN_FACE = 0.5
/** Sin caras: algo por encima del centro. */
const NO_FACES = { x: 0.5, y: 0.35 }

interface Face {
  left: number
  top: number
  width: number
  height: number
  score: number
}

const loadModel = async () => {
  const ort = await import("onnxruntime-web/wasm")
  ort.env.wasm.numThreads = 1
  ort.env.wasm.wasmPaths = {
    wasm: new URL("onnxruntime-web/ort-wasm-simd-threaded.wasm", import.meta.url).href,
  }
  return { ort, session: await ort.InferenceSession.create("/models/yunet.onnx") }
}

let model: ReturnType<typeof loadModel> | undefined

function getModel() {
  model ??= loadModel().catch((error) => {
    model = undefined
    throw error
  })
  return model
}

function overlap(a: Face, b: Face) {
  const width = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)
  const height = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top)
  if (width <= 0 || height <= 0) return 0
  const shared = width * height
  return shared / (a.width * a.height + b.width * b.height - shared)
}

function readFaces(output: InferenceSession.OnnxValueMapType): Face[] {
  const values = (name: string) => output[name].data as Float32Array
  const faces: Face[] = []
  for (const stride of [8, 16, 32]) {
    const columns = SIDE / stride
    const [cls, obj, box] = ["cls", "obj", "bbox"].map((name) => values(`${name}_${stride}`))
    for (let i = 0; i < cls.length; i++) {
      const score = Math.sqrt(Math.max(0, cls[i]) * Math.max(0, obj[i]))
      if (score < MIN_SCORE) continue
      const width = Math.exp(box[i * 4 + 2]) * stride
      const height = Math.exp(box[i * 4 + 3]) * stride
      faces.push({
        left: ((i % columns) + box[i * 4]) * stride - width / 2,
        top: (Math.floor(i / columns) + box[i * 4 + 1]) * stride - height / 2,
        width,
        height,
        score,
      })
    }
  }
  const kept: Face[] = []
  for (const face of faces.sort((a, b) => b.score - a.score)) {
    if (kept.every((other) => overlap(face, other) < MAX_OVERLAP)) kept.push(face)
  }
  return kept
}

/** Busca las caras en el navegador, sin enviar la foto a ningún servicio. */
export async function findFraming(photo: Blob): Promise<Framing> {
  const { ort, session } = await getModel()
  const bitmap = await createImageBitmap(photo)
  try {
    const ratio = bitmap.width / bitmap.height
    const scale = SIDE / Math.max(bitmap.width, bitmap.height)
    const width = bitmap.width * scale
    const height = bitmap.height * scale
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = SIDE
    const context = canvas.getContext("2d", { willReadFrequently: true })
    if (!context) throw new Error("Canvas no disponible")
    context.imageSmoothingQuality = "high"
    context.drawImage(bitmap, 0, 0, width, height)

    const { data } = context.getImageData(0, 0, SIDE, SIDE)
    const pixels = SIDE * SIDE
    const input = new Float32Array(3 * pixels)
    for (let i = 0; i < pixels; i++) {
      input[i] = data[i * 4 + 2]
      input[pixels + i] = data[i * 4 + 1]
      input[2 * pixels + i] = data[i * 4]
    }
    const output = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, SIDE, SIDE]) })

    const faces = readFaces(output)
    if (!faces.length) return { ratio, ...NO_FACES }
    const largest = Math.max(...faces.map((face) => face.height))
    const main = faces.filter((face) => face.height >= largest * MAIN_FACE)
    const middle = (from: (face: Face) => number, to: (face: Face) => number, size: number) =>
      Math.min(1, Math.max(0, (Math.min(...main.map(from)) + Math.max(...main.map(to))) / 2 / size))
    return {
      ratio,
      x: middle((face) => face.left, (face) => face.left + face.width, width),
      y: middle((face) => face.top, (face) => face.top + face.height, height),
    }
  } finally {
    bitmap.close()
  }
}
