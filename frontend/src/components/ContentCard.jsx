import { Link } from 'react-router-dom'
import { Star, Play } from 'lucide-react'
import ContentArt from './ContentArt.jsx'

export default function ContentCard({ content, size = 'md' }) {
  const w = size === 'sm' ? 'w-36' : size === 'lg' ? 'w-56' : 'w-44'
  const h = size === 'sm' ? 'h-52' : size === 'lg' ? 'h-80' : 'h-64'

  return (
    <Link
      to={`/content/${content.content_id}`}
      className={`group block flex-shrink-0 ${w} relative`}
    >
      <div className={`relative ${h} rounded-sm overflow-hidden shadow-card transition-all duration-300 group-hover:scale-[1.04] group-hover:shadow-glow`}>
        <ContentArt content={content} variant={size === 'sm' ? 'thumb' : 'poster'} />

        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1 items-end">
          {content.avg_rating && (
            <div className="badge-red flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              {Number(content.avg_rating).toFixed(1)}
            </div>
          )}
          {content.age_rating && <div className="badge">{content.age_rating}</div>}
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-3 left-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
            <Play className="w-3.5 h-3.5 fill-current" />
            Watch
          </div>
        </div>
      </div>

      <div className="mt-2.5 px-0.5">
        <h3 className="font-display text-base tracking-wide truncate text-cream group-hover:text-red-400 transition-colors">
          {content.title}
        </h3>
        <p className="text-[10px] text-cream/50 truncate uppercase tracking-marquee mt-0.5">
          {content.release_year} <span className="text-red-500/70">·</span> {content.content_type === 'series' ? `${content.total_seasons || 1} season${(content.total_seasons || 1) > 1 ? 's' : ''}` : 'Movie'}
        </p>
      </div>
    </Link>
  )
}
