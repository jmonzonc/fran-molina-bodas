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
| `seo` y 24 `seo-*` (todas menos `seo-audit`), más los agentes de `.claude/agents` | AgriciDaniel/claude-seo 3.0.1 (`63e1a59`) | MIT | Auditoría SEO completa, SEO local, mapas, contenidos, GEO y APIs de Google. Ver «claude-seo» |
| `geo-optimizer` | Auriti-Labs/geo-optimizer-skill 4.34.1 (`a8074e4`) | MIT | Puntuación 0-100 de preparación para buscadores con IA (`geo audit`). Añadida la decisión de no usar `llms.txt` |
| `blender-*` (28) | EL4CTEO/blender-skills 2.1.3 (`d26a132`) | MIT | Modelado, materiales, luz, render y exportación a web. Sin cambios. Ver «Blender» |

Las tres primeras, copiadas el 2026-11-29. Para actualizar: volver a copiar desde el repo de origen.

Las 22 de GSAP, Emil Kowalski, WebGL, `scroll-craft` y `playwright-skill`, copiadas el 2026-12-23
desde jmonzonc/undalab-pre (`829f6d0`), ya adaptadas. Si se reinstalan desde el origen, repetir las adaptaciones.

## claude-seo

Copiada el 2026-12-28. Cambios respecto al origen:

- Su `seo-audit` se llama aquí `seo-site-audit`, porque `seo-audit` ya era la de marketingskills.
- Rutas adaptadas: no está instalada como plugin. Ejecutar siempre desde la raíz del repo.
- Sin `seo-posthog`, `seo-shopify`, `seo-image-gen` ni `seo-ecommerce` (piden otros servicios o no aplican).
- Sin hooks y sin `seo-dataforseo`: Jose descartó DataForSEO y BlogSEO (2026-12-28). Si otra skill
  propone DataForSEO, usar su alternativa gratuita.
- Añadido `seo/scripts/preparar-nube.sh`. En la nube, en la misma shell que el comando:
  `source .claude/skills/seo/scripts/preparar-nube.sh && .claude/skills/seo/scripts/claude-seo run page_checks.py --url https://www.franmomarchbodas.es/ --json`

## Blender

- Sin interfaz, también en la nube: `uv venv --python 3.13 <dir>` y `uv pip install bpy==5.3.1`. Los scripts
  de cada skill se importan y se llaman con `run()`; `run_in_blender.py` sí necesita el Blender completo.
- Con el MCP, en la nube: `.claude/tools/blender-nube.sh` descarga Blender 5.2.5 LTS, instala el add-on, activa
  Poly Haven y lo deja abierto en una pantalla virtual. Sirve también para `run_in_blender.py` (con `BLENDER_EXE`).
- Con el MCP, en un ordenador: Blender abierto y el add-on (`uvx mcp-for-blender install-addon`).
- Poly Haven: assets CC0, API gratuita sin clave (`api.polyhaven.com`, con un User-Agent propio).

## MCP (`.mcp.json`)

Versiones fijadas. `google-search-console` es de solo lectura y lee el JSON de una cuenta de servicio
en la variable `GSC_CREDENTIALS`, que nunca va en el repo. `blender` solo responde donde haya un Blender
abierto con el add-on, y lleva la telemetría apagada.
