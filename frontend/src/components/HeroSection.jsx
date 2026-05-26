import { Link } from 'react-router-dom'
import { Play, Plus, Star } from 'lucide-react'
import ContentArt from './ContentArt.jsx'

export default function HeroSection({ content }) {
  if (!content) return <div className="h-[70vh] skeleton" />

  return (
    <section className="relative h-[82vh] min-h-[520px] overflow-hidden">
      {/* generative content art (CSS only) */}
      <div className="absolute inset-0">
        <ContentArt content={content} variant="hero" />
      </div>

      {/* atmospheric green cinema lighting */}
      <div className="absolute inset-0 pointer-events-none"
           style={{
             background:
               'radial-gradient(60% 70% at 25% 35%, rgba(94,130,40,0.30) 0%, rgba(15,26,10,0.0) 65%), ' +
               'radial-gradient(50% 60% at 80% 90%, rgba(230,48,48,0.18) 0%, rgba(15,26,10,0.0) 70%)',
           }}
      />
      {/* darkening for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/85 to-ink-900/20" />
      <div className="absolute inset-0 bg-hero-fade" />

      {/* projector-flicker scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.08]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.6) 0 1px, transparent 1px 4px)',
          mixBlendMode: 'overlay',
        }}
      />

      <div className="relative z-10 h-full flex items-end pb-24 px-6 lg:px-16 max-w-5xl">
        <div className="space-y-5 animate-fadeIn">
          <div className="flex items-center gap-3 text-sm flex-wrap">
            <span className="badge-red">★ Featured</span>
            {content.age_rating && <span className="badge">{content.age_rating}</span>}
            <span className="text-cream/70 uppercase tracking-marquee text-xs">{content.release_year}</span>
            {content.avg_rating && (
              <span className="flex items-center gap-1 text-red-400 text-xs uppercase tracking-marquee">
                <Star className="w-3.5 h-3.5 fill-current" />
                {Number(content.avg_rating).toFixed(1)} / 10
              </span>
            )}
          </div>

          <h1
            className="font-display text-6xl md:text-8xl leading-[0.9] text-balance"
            style={{ textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}
          >
            {content.title}
          </h1>

          {content.genres && (
            <p className="text-red-400 text-xs tracking-marquee uppercase">
              {content.genres.split(', ').slice(0, 4).join('  ·  ')}
            </p>
          )}

          <p className="text-cream/80 text-base md:text-lg leading-relaxed max-w-2xl line-clamp-3 text-balance">
            {content.description}
          </p>

          <div className="flex items-center gap-3 pt-3">
            <Link to={`/content/${content.content_id}`} className="btn-primary">
              <Play className="w-4 h-4 fill-current" /> Play
            </Link>
            <Link to={`/content/${content.content_id}`} className="btn-ghost">
              <Plus className="w-4 h-4" /> More info
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
