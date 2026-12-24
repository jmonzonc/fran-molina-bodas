import { z } from "zod"

const fraction = z.number().min(0).max(1)

export const framingSchema = z.object({ ratio: z.number().min(0.1).max(10), x: fraction, y: fraction })
