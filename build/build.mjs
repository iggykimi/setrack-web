// Writes the 22 pages (home + privacy, 11 languages) and the sitemap from build/texts.mjs.
// No dependencies: `node build/build.mjs` from the repo root, then commit the output.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE, UPDATED, VERSION } from './config.mjs'
import { LANGS, LINKS, FAQ } from './texts.mjs'
import { webpSize } from './webp.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CODES = Object.keys(LANGS)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** Relative prefix back to the site root from a page path ('' → '', 'en/privacy/' → '../../'). */
const up = (path) => '../'.repeat(path.split('/').filter(Boolean).length)

/* The app's barbell (src/components/Barbell.tsx): same geometry, heaviest plates inside. */
const HEIGHTS = [60, 54, 48, 42, 36]
const PLATES = ['push', 'pull', 'legs', 'core', 'push']
function barbell(label) {
  const W = 320, MID = 32, PW = 10, GAP = 3, SLEEVE = 96
  const pairs = PLATES.map((region, i) => {
    const h = HEIGHTS[i], off = i * (PW + GAP), y = MID - h / 2
    return `<g class="par" style="--i:${i}" data-region="${region}">` +
      `<rect class="izq" x="${SLEEVE - off - PW - 10}" y="${y}" width="${PW}" height="${h}" rx="3"/>` +
      `<rect class="der" x="${W - SLEEVE + off + 10}" y="${y}" width="${PW}" height="${h}" rx="3"/></g>`
  }).join('')
  return `<svg class="barra" viewBox="0 0 ${W} 64" role="img" aria-label="${esc(label)}"><g class="cuerpo">` +
    `<rect x="4" y="29.5" width="${W - 8}" height="5" rx="2.5" fill="var(--line)"/>` +
    `<rect x="${SLEEVE - 8}" y="25" width="6" height="14" rx="2" fill="var(--dust)"/>` +
    `<rect x="${W - SLEEVE + 2}" y="25" width="6" height="14" rx="2" fill="var(--dust)"/>${pairs}</g>` +
    // Where the last (outermost) pair lands.
    chalk(SLEEVE - (PLATES.length - 1) * (PW + GAP) - PW - 10, -1) + chalk(W - SLEEVE + (PLATES.length - 1) * (PW + GAP) + 10 + PW, 1) + '</svg>'
}

/* A puff of chalk where the last plate lands: specks flying out from the collar, the app's record
   «polvo de tiza». Fixed directions, so every page draws the same puff. */
const DUST = [[38, -22], [30, -8], [44, 6], [26, 20], [16, -30], [8, 28], [34, 30], [22, -36], [48, -12], [12, 10], [40, 18], [28, -2], [18, 34], [36, -30]]
/** `side` -1 on the left sleeve, 1 on the right: the puff flies out, away from the bar's centre. */
function chalk(x, side) {
  const specks = DUST.map(([dx, dy], i) => `<circle cx="${x}" cy="${32 + ((i % 5) - 2) * 6}" r="${1.2 + (i % 4) * 0.45}" style="--dx:${dx * side}px;--dy:${dy}px;--j:${i}"/>`).join('')
  return `<g class="tiza" aria-hidden="true">${specks}</g>`
}

function alternates(kind) {
  const href = (c) => SITE + (kind === 'home' ? LANGS[c].path : LANGS[c].privacy)
  return CODES.map((c) => `<link rel="alternate" hreflang="${LANGS[c].htmlLang}" href="${href(c)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${href('en')}">`
}

function head({ t, code, path, kind, title, description }) {
  const base = up(path)
  const og = code === 'es' ? 'og.jpg' : `og-${code}.jpg`
  const faq = FAQ[code]
  const locales = CODES.filter((c) => c !== code)
    .map((c) => `<meta property="og:locale:alternate" content="${LANGS[c].ogLocale}">`).join('\n')
  const ld = kind === 'home' ? `<script type="application/ld+json">${JSON.stringify([{
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'SetRack',
    url: SITE + path,
    downloadUrl: LINKS.play,
    installUrl: LINKS.play,
    operatingSystem: 'Android',
    applicationCategory: 'HealthApplication', applicationSubCategory: 'Workout Tracker', description, inLanguage: t.htmlLang, isAccessibleForFree: true,
    softwareVersion: VERSION,
    dateModified: UPDATED,
    permissions: 'android.permission.VIBRATE, android.permission.POST_NOTIFICATIONS',
    image: `${SITE}assets/icon.svg`,
    screenshot: `${SITE}assets/img/${code}-sesion.webp`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    featureList: t.features.map(([f]) => f),
    author: { '@type': 'Person', name: 'iggykimi', url: 'https://github.com/iggykimi' },
    sameAs: [LINKS.play],
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: t.htmlLang,
    mainEntity: faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }, {
    '@context': 'https://schema.org', '@type': 'HowTo', inLanguage: t.htmlLang,
    name: t.howTitle.join(' '),
    step: t.how.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
  }])}</script>` : ''
  return `<!DOCTYPE html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#000000">
<meta name="robots" content="index, follow, max-image-preview:large">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
${alternates(kind)}
<link rel="icon" href="${base}assets/icon.svg" type="image/svg+xml">
<link rel="alternate" type="text/plain" href="${SITE}llms.txt" title="llms.txt">
<link rel="alternate" type="text/markdown" href="${SITE}pricing.md" title="Pricing">
<link rel="preload" href="${base}fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/site.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SetRack">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}assets/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:locale" content="${t.ogLocale}">
${locales}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}assets/${og}">
<meta name="twitter:image:alt" content="${esc(title)}">
${ld}
</head>`
}

function header({ t, code, path, kind }) {
  const base = up(path)
  const href = (c) => (base + (kind === 'home' ? LANGS[c].path : LANGS[c].privacy)) || './'
  const langs = CODES.map((c) => {
    const current = c === code ? ' aria-current="page"' : ''
    return `<a href="${href(c)}" hreflang="${LANGS[c].htmlLang}" lang="${LANGS[c].htmlLang}"${current}>${esc(LANGS[c].name)}</a>`
  }).join('')
  return `<a class="saltar" href="#contenido">${esc(t.skip)}</a>
<header class="cabecera envoltura">
  <a class="marca" href="${base + t.path || './'}"><img src="${base}assets/icon.svg" alt="" width="28" height="28"><span>SetRack</span></a>
  ${kind === 'home' ? `<nav class="secciones" aria-label="${esc(t.navLabel)}">
    <a href="#app">${esc(t.nav[0])}</a>
    <a href="#preguntas">${esc(t.nav[1])}</a>
    <a href="#privacidad">${esc(t.nav[2])}</a>
  </nav>` : ''}
  <nav class="idiomas" aria-label="${esc(t.langNav)}">
    <details>
      <summary aria-label="${esc(t.langNav)}: ${esc(t.name)}">${esc(t.name)}</summary>
      <div class="lista">${langs}</div>
    </details>
  </nav>
</header>`
}

function policyBlock(t, { standalone, base }) {
  const p = t.policy
  const tag = standalone ? 'h1' : 'h3'
  const own = standalone ? '' : `<p class="aparte"><a href="${base}${t.privacy}">${esc(p.own)} →</a></p>`
  return `<article class="politica" id="politica">
  <${tag}>${esc(p.title)}</${tag}>
  <p class="fecha">${esc(p.updated)}</p>
  ${p.body.map((b) => `<p>${esc(b)}</p>`).join('\n  ')}
  <ul>${p.list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
  <p>${esc(p.after)}</p>
  <p>${esc(p.contact[0])}<a href="${LINKS.issues}">${esc(p.contact[1])}</a>${esc(p.contact[2])}</p>
  ${own}
</article>`
}

function footer(t, base) {
  return `<footer class="pie envoltura">
  <div class="pie-info">
    <p class="pie-marca"><img src="${base}assets/icon.svg" alt="" width="22" height="22">SetRack · 2026</p>
    <p class="pie-nota">${esc(t.footer.note)}</p>
  </div>
  <nav aria-label="SetRack">
    <a href="${LINKS.kofi}">Ko-fi</a>
    <a href="${LINKS.issues}">${esc(t.footer.issues)}</a>
    <a href="${base}${t.privacy}">${esc(t.footer.privacy)}</a>
    <a href="${base}pricing.md">pricing.md</a>
    <a href="${base}llms.txt">llms.txt</a>
  </nav>
</footer>`
}

const twoLines = ([a, b]) => `${esc(a)} <span class="tenue">${esc(b)}</span>`

function home(code) {
  const t = LANGS[code]
  const base = up(t.path)
  const img = (name, alt) => {
    const file = `assets/img/${code}-${name}.webp`
    const { width, height } = webpSize(join(ROOT, file))
    return `<img src="${base}${file}" alt="${esc(alt)}" width="${width}" height="${height}" ${name === 'sesion' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
  }
  const features = t.features.map(([f, d], i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><span><strong>${esc(f)}</strong> ${esc(d)}</span></li>`).join('\n      ')
  const vLang = code === 'es' ? 'es' : 'en'
  const vTrackLabel = vLang === 'es' ? 'Español' : 'English'
  return `${head({ t, code, path: t.path, kind: 'home', title: t.title, description: t.description })}
<body>
${header({ t, code, path: t.path, kind: 'home' })}
<main id="contenido" tabindex="-1">
  <section class="portada envoltura" aria-labelledby="t-portada">
    <div class="portada-texto">
      <h1 id="t-portada">${twoLines(t.hero)}</h1>
      ${barbell(t.barLabel)}
      <p class="entrada">${esc(t.lead)}</p>
      <div class="acciones">
        <a class="play" href="${LINKS.play}&amp;hl=${t.htmlLang}&amp;referrer=utm_source%3Dsetrack_web%26utm_medium%3Dlanding%26utm_campaign%3Dhero">${esc(t.play)}</a>
        <a class="probar" href="${base}demo/">${esc(t.tryDemo)}</a>
        <a class="ver-demo" href="#demo"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path fill="currentColor" d="M4 2L16 9 4 16Z"/></svg>${esc(t.watch)} <span>0:22</span></a>
      </div>
      <ul class="confianza">
        ${t.trust.map((x) => `<li>${esc(x)}</li>`).join('\n        ')}
      </ul>
    </div>
    <div class="sesion">
      <figure class="pantalla">${img('sesion', t.altSession)}</figure>
    </div>
  </section>

  <section class="como envoltura" id="como" aria-labelledby="t-como">
    <h2 id="t-como">${twoLines(t.howTitle)}</h2>
    <ol class="pasos">
      ${t.how.map(([title, text], i) => `<li><span class="n" aria-hidden="true">0${i + 1}</span><strong>${esc(title)}</strong><p>${esc(text)}</p></li>`).join('\n      ')}
    </ol>
    <figure class="demo">
      <video id="demo" controls muted loading="lazy" preload="none" playsinline width="1920" height="1080" poster="${base}assets/video/poster-${vLang}.webp" aria-describedby="demo-pie">
        <source src="${base}assets/video/demo-${vLang}.mp4" type="video/mp4">
        <track src="${base}assets/video/demo-${vLang}.vtt" kind="captions" srclang="${vLang}" label="${vTrackLabel}">
      </video>
      <figcaption id="demo-pie">${esc(t.videoCaption)}</figcaption>
    </figure>
  </section>

  <section class="app envoltura" id="app" aria-labelledby="t-app">
    <div class="app-texto">
      <h2 id="t-app">${twoLines(t.appTitle)}</h2>
      <ol class="series">
      ${features}
      </ol>
    </div>
    <figure class="pantalla selector">${img('selector', t.altPicker)}</figure>
  </section>

  <section class="preguntas envoltura" id="preguntas" aria-labelledby="t-preguntas">
    <h2 id="t-preguntas">${twoLines(FAQ[code].title)}</h2>
    <dl class="respuestas">
      ${FAQ[code].items.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('\n      ')}
    </dl>
  </section>

  <section class="datos envoltura" id="privacidad" aria-labelledby="t-datos">
    <h2 id="t-datos">${twoLines(t.dataTitle)}</h2>
    <p class="entrada">${esc(t.dataLead)}</p>
    ${policyBlock(t, { standalone: false, base })}
  </section>

  <section class="apoyo envoltura" aria-labelledby="t-apoyo">
    <h2 id="t-apoyo" class="encendido">${esc(t.supportTitle)}</h2>
    <div class="apoyo-texto">
      <p>${esc(t.supportLead)}</p>
      <div class="acciones">
        <a class="play" href="${LINKS.play}&amp;hl=${t.htmlLang}&amp;referrer=utm_source%3Dsetrack_web%26utm_medium%3Dlanding%26utm_campaign%3Dfooter">${esc(t.play)}</a>
        <a class="cafe" href="${LINKS.kofi}">${esc(t.kofi)}</a>
      </div>
    </div>
  </section>
</main>
${footer(t, base)}
<script src="${base}assets/demo.js"></script>
</body>
</html>
`
}

function privacy(code) {
  const t = LANGS[code]
  const base = up(t.privacy)
  return `${head({ t, code, path: t.privacy, kind: 'privacy', title: `${t.policy.title} · SetRack`, description: t.dataLead })}
<body>
${header({ t, code, path: t.privacy, kind: 'privacy' })}
<main id="contenido" tabindex="-1" class="envoltura legal">
  <p class="volver"><a href="${base + t.path || './'}">← ${esc(t.policy.back)}</a></p>
  ${policyBlock(t, { standalone: true, base })}
</main>
${footer(t, base)}
</body>
</html>
`
}

function sitemap() {
  const block = (kind) => CODES.map((c) => {
    const loc = SITE + (kind === 'home' ? LANGS[c].path : LANGS[c].privacy)
    const alts = CODES.map((a) => `    <xhtml:link rel="alternate" hreflang="${LANGS[a].htmlLang}" href="${SITE + (kind === 'home' ? LANGS[a].path : LANGS[a].privacy)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE + (kind === 'home' ? LANGS['en'].path : LANGS['en'].privacy)}"/>`
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${UPDATED}</lastmod>\n${alts}\n  </url>`
  }).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${block('home')}
${block('privacy')}
</urlset>
`
}

function write(rel, text) {
  const file = join(ROOT, rel, rel.endsWith('.xml') ? '' : 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

for (const code of CODES) {
  write(LANGS[code].path, home(code))
  write(LANGS[code].privacy, privacy(code))
}
write('sitemap.xml', sitemap())
console.log(`built ${CODES.length * 2} pages`)
