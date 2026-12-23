/** Monograma, nombre o logotipo completo: silueta SVG que toma el color del texto. */
export function Marca({ tipo = "mark", className = "" }: { tipo?: "mark" | "name" | "stack"; className?: string }) {
  return <span aria-hidden="true" className={`marca marca-${tipo} ${className}`} />
}
