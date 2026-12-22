import localFont from "next/font/local"

// Autoalojadas (OFL): el build no depende de fonts.googleapis.com y se
// sirven desde el mismo origen con preload. Variables: un archivo por estilo.
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
})

const playfair = localFont({
  src: [
    { path: "../fonts/playfair-display-latin-wght-normal.woff2", style: "normal", weight: "400 900" },
    { path: "../fonts/playfair-display-latin-wght-italic.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--font-serif",
  display: "swap",
})

export const FONT_VARIABLES = `${inter.variable} ${playfair.variable}`
