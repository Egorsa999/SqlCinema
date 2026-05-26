import { useMemo } from 'react'
import { accentOf, gradientCss, monogramFor, patternSvgDataUri } from '../lib/visuals.js'

/**
 * CSS-only artwork for any media item. No external images, ever.
 *
 * Variants:
 *   - "poster"   2:3 vertical, large monogram + title
 *   - "thumb"    small variant of poster (search results, lists)
 *   - "backdrop" 16:9 wide background (player, detail page)
 *   - "hero"     full-bleed gradient for landing page hero
 */
export default function ContentArt({ content, variant = 'poster', className = '', children }) {
  const accent = useMemo(() => accentOf(content || {}), [content?.content_id, content?.title])
  const gradient = useMemo(() => gradientCss(content || {}), [content?.content_id, content?.title])
  const pattern = useMemo(() => patternSvgDataUri(content || {}), [content?.content_id, content?.title])
  const monogram = useMemo(() => monogramFor(content || {}), [content?.title])

  const base = {
    backgroundImage: `${pattern}, ${gradient}`,
    backgroundBlendMode: 'overlay, normal',
  }

  if (variant === 'hero' || variant === 'backdrop') {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`} style={base}>
        {/* radial spotlight */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(60% 80% at 30% 40%, ${accent}22 0%, transparent 60%), radial-gradient(40% 60% at 80% 90%, ${accent}1a 0%, transparent 70%)`,
          }}
        />
        {/* film-grain noise */}
        <div className="absolute inset-0 bg-noise opacity-[0.06] mix-blend-overlay pointer-events-none" />
        {/* faint giant monogram */}
        <div
          className="absolute -bottom-10 -right-6 font-display font-black select-none pointer-events-none leading-none"
          style={{
            fontSize: variant === 'hero' ? '34vw' : '52vh',
            color: accent,
            opacity: 0.07,
            letterSpacing: '-0.05em',
          }}
        >
          {monogram}
        </div>
        {children}
      </div>
    )
  }

  // poster + thumb
  const isThumb = variant === 'thumb'
  return (
    <div className={`relative overflow-hidden w-full h-full ${className}`} style={base}>
      {/* spotlight */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(70% 60% at 30% 25%, ${accent}26 0%, transparent 65%)`,
        }}
      />
      {/* film-strip side bars */}
      <div className="absolute left-0 top-0 bottom-0 w-2 flex flex-col justify-between py-2">
        {Array.from({ length: isThumb ? 6 : 10 }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-sm mx-auto" style={{ background: `${accent}44` }} />
        ))}
      </div>
      <div className="absolute right-0 top-0 bottom-0 w-2 flex flex-col justify-between py-2">
        {Array.from({ length: isThumb ? 6 : 10 }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-sm mx-auto" style={{ background: `${accent}44` }} />
        ))}
      </div>

      {/* monogram */}
      <div
        className="absolute inset-0 flex items-center justify-center font-display font-black select-none pointer-events-none"
        style={{
          fontSize: isThumb ? '4.5rem' : '8.5rem',
          color: accent,
          opacity: 0.22,
          letterSpacing: '-0.05em',
          transform: 'translateY(-0.18em)',
          textShadow: '0 4px 30px rgba(0,0,0,0.4)',
        }}
      >
        {monogram}
      </div>

      {/* title block */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
        <div className="text-[10px] uppercase tracking-[0.25em] text-white/60 mb-1">
          {content?.content_type === 'series' ? 'Series' : 'Feature'} {content?.release_year ? `· ${content.release_year}` : ''}
        </div>
        <div
          className={`font-display font-bold leading-tight ${isThumb ? 'text-sm line-clamp-2' : 'text-xl line-clamp-3'}`}
          style={{ color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}
        >
          {content?.title || 'Untitled'}
        </div>
      </div>

      {/* film-grain noise */}
      <div className="absolute inset-0 bg-noise opacity-[0.08] mix-blend-overlay pointer-events-none" />
      {children}
    </div>
  )
}
