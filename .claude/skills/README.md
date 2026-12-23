# Skills del proyecto

Skills de terceros vendorizadas para que Claude Code las cargue al
trabajar en este repo. Cada carpeta conserva su licencia original.

| Skill | Origen | Licencia | Para qué |
|---|---|---|---|
| `ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill | MIT | Reglas UX/accesibilidad/responsive priorizadas + buscador local (`python3 scripts/search.py`) de estilos, paletas, tipografías y guías |
| `impeccable` | pbakaus/impeccable | Apache 2.0 | Dirección de diseño, auditoría, critique y polish. Su lanzador (`scripts/impeccable`) descarga un binario la primera vez que se ejecuta |
| `taste-skill` | leonxlnx/taste-skill | MIT | Criterio anti-plantilla y "moments" de webs premiadas. Sin `assets/` (ver ASSETS.md) |
| `ai-seo`, `seo-audit`, `schema` | coreyhaines31/marketingskills (`52e78c7`) | MIT | GEO, auditoría SEO (incluye SEO local) y datos estructurados. Sin `evals/`. Copiadas el 2026-12-22 |
| `gsap-core`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance` | gsap-skills (oficiales de GSAP) | MIT | Animación con GSAP. En `gsap-scrolltrigger`, corregido el ejemplo de scroll horizontal y añadida la sincronización con Lenis |
| `emil-design-eng`, `choreograph`, `animate`, `animation-performance`, `apple-design`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `fix-layout-shift`, `mobile-native` | emilkowalski/skills | MIT | Criterio y rendimiento de animación, CLS y tacto nativo en móvil. En `review-animations`, quitado `disable-model-invocation` |
| `shader-glsl`, `threejs-animation`, `particle-system` | iart-ai/webgl-animation-skills | MIT | Shaders y WebGL. Las dos últimas, solo si el proyecto usa Three.js |
| `scroll-craft` | nateherkai/scroll-craft | MIT | Landings guiadas por scroll. Quitados `scripts/kie.mjs` (sube imágenes a kie.ai, de pago) y `allowed-tools`, que preaprobaba Bash. Necesita Chrome, ffmpeg y `playwright-core` |
| `playwright-skill` | lackeyjb/playwright-skill | MIT | Pruebas en navegador. En local, `npm run setup`; en la nube Playwright ya está instalado. Quitado `allowed-tools` |

Las tres primeras, copiadas el 2026-11-29. Para actualizar: volver a copiar desde el repo de origen.

Las 22 de GSAP, Emil Kowalski, WebGL, `scroll-craft` y `playwright-skill`, copiadas el 2026-12-23
desde jmonzonc/undalab-pre (`829f6d0`), ya adaptadas. Si se reinstalan desde el origen, repetir las adaptaciones.
