// Deterministic CSS visuals for content posters / backdrops.
// All artwork comes from gradients, typography and SVG noise — no external images.

const PALETTES = [
  { name: 'purple-royal',  from: '#1e1b3a', via: '#3a1c4e', to: '#5b2d5c', accent: '#e3c258' },
  { name: 'teal-deep',     from: '#0b1f2b', via: '#0e3a4e', to: '#1c5a6e', accent: '#7fdcd0' },
  { name: 'crimson-noir',  from: '#2a0f0a', via: '#491516', to: '#7a1e1f', accent: '#e8a87c' },
  { name: 'midnight-blue', from: '#0a1424', via: '#16294a', to: '#1f3d6d', accent: '#a8c5e0' },
  { name: 'bronze-sepia',  from: '#1a1610', via: '#3d2e1c', to: '#6b4f2a', accent: '#e0bc5c' },
  { name: 'emerald',       from: '#0a1c12', via: '#163b25', to: '#205b3c', accent: '#9bd99b' },
  { name: 'rose-dusk',     from: '#1c0b18', via: '#3a162b', to: '#6b2545', accent: '#f3b6c1' },
  { name: 'amber-rust',    from: '#1c0f06', via: '#4a230f', to: '#8a3f1a', accent: '#f0a050' },
  { name: 'cyan-noir',     from: '#070f17', via: '#0f2933', to: '#1c4651', accent: '#67d8e8' },
  { name: 'indigo-storm',  from: '#0a0a1c', via: '#1c1b3a', to: '#39376b', accent: '#9b8fe0' },
  { name: 'olive-ash',     from: '#101108', via: '#23260e', to: '#3f4319', accent: '#cad670' },
  { name: 'mauve-velvet',  from: '#15091a', via: '#321a3a', to: '#4f2e5f', accent: '#d6a6e8' },
]

const PATTERNS = ['dots', 'rings', 'lines', 'arc', 'grid']

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h | 0)
}

export function seedOf(content) {
  return String(content?.title || content?.content_id || content?.id || 'sqlcinema')
}

export function paletteFor(content) {
  return PALETTES[hash(seedOf(content)) % PALETTES.length]
}

export function patternFor(content) {
  return PATTERNS[hash(seedOf(content) + ':pat') % PATTERNS.length]
}

export function angleFor(content) {
  return (hash(seedOf(content) + ':ang') % 8) * 45     // 0,45,90,...,315
}

export function monogramFor(content) {
  const t = String(content?.title || '').trim()
  if (!t) return '·'
  const parts = t.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Build CSS gradient string for a content item.
export function gradientCss(content, opts = {}) {
  const p = paletteFor(content)
  const a = opts.angle ?? angleFor(content)
  return `linear-gradient(${a}deg, ${p.from} 0%, ${p.via} 55%, ${p.to} 100%)`
}

// Inline SVG ornament — uses CSS color from the palette so it composes with backgrounds.
export function patternSvgDataUri(content) {
  const p = paletteFor(content)
  const pat = patternFor(content)
  const accent = encodeURIComponent(p.accent)
  let body = ''
  if (pat === 'dots') {
    body = `<defs><pattern id='p' x='0' y='0' width='28' height='28' patternUnits='userSpaceOnUse'><circle cx='14' cy='14' r='1.2' fill='${accent}' opacity='0.18'/></pattern></defs><rect width='100%' height='100%' fill='url(%23p)'/>`
  } else if (pat === 'rings') {
    body = `<g fill='none' stroke='${accent}' stroke-opacity='0.22' stroke-width='1.2'><circle cx='80%25' cy='110%25' r='420'/><circle cx='80%25' cy='110%25' r='320'/><circle cx='80%25' cy='110%25' r='220'/><circle cx='80%25' cy='110%25' r='140'/></g>`
  } else if (pat === 'lines') {
    body = `<defs><pattern id='p' x='0' y='0' width='6' height='12' patternUnits='userSpaceOnUse' patternTransform='rotate(20)'><line x1='0' y1='0' x2='0' y2='12' stroke='${accent}' stroke-opacity='0.12' stroke-width='1.4'/></pattern></defs><rect width='100%25' height='100%25' fill='url(%23p)'/>`
  } else if (pat === 'arc') {
    body = `<g fill='none' stroke='${accent}' stroke-opacity='0.22' stroke-width='1.4'><path d='M-20 200 Q 200 -20 420 200' /><path d='M-20 260 Q 200 40 420 260' /><path d='M-20 320 Q 200 100 420 320' /></g>`
  } else {
    body = `<defs><pattern id='p' x='0' y='0' width='48' height='48' patternUnits='userSpaceOnUse'><path d='M48 0H0V48' fill='none' stroke='${accent}' stroke-opacity='0.10' stroke-width='1'/></pattern></defs><rect width='100%25' height='100%25' fill='url(%23p)'/>`
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' preserveAspectRatio='none'>${body}</svg>`
  return `url("data:image/svg+xml;utf8,${svg}")`
}

export function accentOf(content) {
  return paletteFor(content).accent
}
