# DESIGN.md — SetRack web (dirección vigente, 2026-11-14)

## Concepto
La web es la barra de la app. Pocas palabras en la condensada enorme de la app,
la barra cargándose de discos y dos pantallas reales. Una idea por bloque:
qué es, cómo funciona, qué hace, tus datos y apoyar. Debe sentirse hecha a
mano, no como una plantilla de producto.


## Lenguaje (el de la app: `src/styles/tokens.css`)
- Negro AMOLED `#000`, superficies `--surface #121315`, líneas `--line #2c2f33` y `--line-soft #1f2124`.
- Texto en tiza `#eceee8`. El secundario va en `--mist #b9bfc6` (entradillas), `--dust #9ba3ab` y `--faint #7c848d`; la segunda línea de cada titular va en `--faint`.
- Color **solo** de discos: push `#f2555a`, pull `#4a8cff`, legs `#2ba868`, core `#e6e8eb`. Nunca en botones.
- Botón principal en tiza sólida con texto `--ink`, igual que en la app: es Google Play («Disponible en Google Play», con `&hl=` del idioma de la página). La demo queda al lado y Ko-fi en Apoyo y el pie.
- Tipo: Archivo variable self-hosted (`fonts/archivo-latin.woff2`, eje de anchura 62–125 %). Los titulares van a `font-stretch: 68%`, peso 800 y `line-height: 0.86`. El texto se lee en anchura normal.
- Radios: 30 px en pantallas, 26 px en la tarjeta legal, 999 px en píldoras.

## Tono (2026-10-05)
Llano y modesto: describe lo que hace la app como lo contaría quien la hizo para sí y la comparte («Un diario de gimnasio sencillo», «Tus datos se quedan en tu móvil»). Nada de eslóganes imperativos ni tríos «Sin X. Sin Y. Sin Z.»; los hechos de privacidad se dicen con naturalidad. Los textos de las capturas de Play siguen el mismo tono (`docs/play/store/copy.mjs` del repo de la app). Las imágenes OG salen de `docs/play/store/compose.mjs` de ese repo.

## Composición
1. **Portada**: titular, entradilla, Google Play, botón secundario a la demo interactiva en navegador (`/demo/`), enlace al vídeo (`#demo`) y cuatro ventajas. La barra va horizontal bajo el titular. La sesión se ve a la derecha en escritorio y debajo en móvil. La marca se lee también en móvil.
2. **Cómo funciona**: titular + 3 pasos en el orden de una sesión + vídeo demo autoalojado de 22 s (`assets/video/demo-{es,en}.mp4`, WebP `poster`, subtítulos WebVTT, `loading="lazy"` + `preload="none"`, sin peticiones externas).
3. **La app** (`#app`): titular + lista de 8 funciones con la forma de las filas de la app (número condensado y texto; sin disco de color: los colores de los discos solo marcan datos). El selector de ejercicios acompaña a la lista y se muestra completo.
4. **Preguntas** (`#preguntas`): titular + 6 respuestas en dos columnas en escritorio (3+3 simétricas).
5. **Tus datos** (`#privacidad`): titular + entradilla. La política íntegra (`#politica`) va al lado en escritorio y debajo en móvil.
6. **Apoyo**: «Es gratis.» a la izquierda + texto y Play/Ko-fi a la derecha.
7. Pie: marca, nota de autoría con fecha de actualización, Ko-fi, incidencias, privacidad, `pricing.md` y `llms.txt`.

## Movimiento (2026-10-20)
Un momento orquestado al cargar y un detalle ligado al scroll. La animación de la barra y el titular de apoyo usan CSS. El vídeo se reproduce silenciado al entrar en pantalla y se pausa al salir mediante `assets/demo.js`. Sin JavaScript se usan los controles nativos. Con
`prefers-reduced-motion` no se mueve nada.
- **Carga de la barra**: cada par de discos entra rápido y «pesa» al llegar
  (rebote de 5 px), de dentro a fuera, 110 ms entre pares. Con el último puesto,
  la barra cede 2,5 px y se asienta, y sale un golpe de tiza (14 motas en
  direcciones fijas) de los discos exteriores. Dura unos 2 s y ocurre una vez.
- **«Es gratis.»** pasa de `--faint` a tiza con una banda de luz al entrar en
  pantalla (`animation-timeline: view()`, solo con `@supports`). El `h2` lleva
  `line-height: 1.08` con `padding-bottom: 0.1em` (1.12 en CJK): con el 0.86 de
  los titulares el `background-clip: text` recortaba los descendentes (la tinta
  sobresalía de la caja del fondo). `build/check.mjs` lo vigila.
- Hover solo con `(hover: hover) and (pointer: fine)`; los botones se hunden a
  `scale(0.97)` al pulsar.
- No añadas entradas con fundido en cada sección ni efectos sueltos: el
  movimiento está en la barra y en el titular de apoyo.

## Idiomas y URLs
- `build/texts.mjs` contiene todo el texto. `node build/build.mjs` genera las 22 páginas y `sitemap.xml`; `node build/check.mjs` las valida (3 nodos JSON-LD, `HowTo` con los 3 pasos, dimensiones reales de cada captura vía `build/webp.mjs`, `loading="lazy"` en el selector y prioridad alta en la sesión, nav de secciones, 4 ventajas, robots + Twitter + `og:image:alt`). **No edites los `index.html` a mano.**
- Inicio: `/` (es), `/en/`, `/pt/` (pt-BR), `/de/`, `/fr/`, `/it/`, `/pl/`, `/nl/`, `/ja/`, `/ko/`, `/zh-tw/` (chino tradicional).
- Privacidad: `/privacidad/`, `/en/privacy/`, `/pt/privacidade/`, `/de/datenschutz/`, `/fr/confidentialite/`, `/it/privacy/`, `/pl/prywatnosc/`, `/nl/privacy/`, `/ja/privacy/`, `/ko/privacy/`, `/zh-tw/privacy/`.
- La URL registrada en Play es `/`, así que la portada conserva la política íntegra en `#politica`.
- hreflang en todas las páginas, con `x-default` → `/en/`. El selector de idioma es un `<details>` nativo con los 11 nombres: sin JS y sin desbordar en móvil.
- Capturas: `assets/img/{lang}-sesion.webp` y `{lang}-selector.webp`, recortes de las series `SHOTS=1` de la app (640 px de ancho, webp q82). OG: `assets/og.jpg` (es) y `og-{lang}.jpg`, renderizadas desde la propia portada.

## Claims (prohibiciones)
- Solo hechos verificados en el código o en `docs/play/ficha-play.md`: gratis, sin anuncios, sin cuenta, sin permiso de internet (permisos: vibración y, si se activa, notificaciones), datos en el móvil, copia en Descargas y CSV, 145 ejercicios base + propios, tres programas de inicio con series calculadas, 1RM estimado (hasta 25 reps), recordatorio opcional de reloj deportivo, 8 temas, 22 idiomas en la app y 11 en la web, kg/lb. La versión que cita el JSON-LD (`softwareVersion`) es la de producción en Play.
- Prohibido: temporizador de descanso, importar CSV y «qué discos cargar» (no hay calculadora de discos). El calentamiento son 3 aproximaciones calculadas sobre la última sesión.
- Sin enlaces de descarga de APK. Play: `https://play.google.com/store/apps/details?id=com.setrack.app`. Ko-fi: `https://ko-fi.com/iggykimi`.
- Cero peticiones externas: fuente, iconos e imágenes servidos desde el repo.

## SEO y GEO (2026-11-14)
Títulos y descripciones por idioma con «Android» y «sin conexión/offline»: lo que alguien buscaría. Tres nodos JSON-LD por portada (`SoftwareApplication` con `softwareVersion`, `screenshot` e `installUrl`; `FAQPage`; `HowTo` con los 3 pasos). `robots` con `max-image-preview:large`, `og:image:alt` y títulos de Twitter. `llms.txt` con los hechos y enlaces por idioma. Todo el contenido está en el HTML y se sirve desde el mismo dominio.

## Verificación antes de publicar
1. `node build/build.mjs` y `node build/check.mjs`.
2. Servir en local y sacar capturas a 1440 y 390 px de las 11 portadas y las 11 políticas: sin desbordes horizontales, tildes y caracteres CJK intactos, cero errores de consola.
3. Comprobar los enlaces internos (todo en 200).
4. Ya publicado, comprobar que `/`, `/en/` … y `sitemap.xml` responden 200.
