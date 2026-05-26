import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Clock, Film } from 'lucide-react'

const fmt = (seconds) => {
  if (!seconds) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function EpisodeList({ seasons = [], contentType }) {
  const [activeIdx, setActiveIdx] = useState(0)

  if (seasons.length === 0) return null

  const isMovie = contentType === 'movie'
  const active = seasons[activeIdx]
  const episodes = active?.episodes || []

  // For movies, show a single "Watch Now" card pointing to the first episode
  if (isMovie && episodes.length > 0) {
    const ep = episodes[0]
    return (
      <section className="mt-8">
        <h2 className="font-display text-3xl md:text-4xl tracking-marquee mb-5 flex items-center gap-3">
          <span className="inline-block w-2.5 h-7 bg-red-500" />
          <Film className="w-6 h-6" /> Feature Film
        </h2>
        <Link
          to={`/watch/${ep.episode_id}`}
          className="inline-flex items-center gap-4 p-5 card hover:border-red-500/60 hover:bg-ink-800 transition-all group max-w-sm"
        >
          <div className="w-12 h-12 bg-red-500 group-hover:bg-red-400 flex items-center justify-center transition-colors flex-shrink-0">
            <Play className="w-6 h-6 fill-current text-white translate-x-0.5" />
          </div>
          <div>
            <div className="font-display text-xl tracking-marquee">Watch now</div>
            <div className="text-xs text-cream/50 flex items-center gap-1 mt-1 uppercase tracking-marquee">
              <Clock className="w-3 h-3" /> {fmt(ep.duration_seconds)}
            </div>
          </div>
        </Link>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-display text-3xl md:text-4xl tracking-marquee flex items-center gap-3">
          <span className="inline-block w-2.5 h-7 bg-red-500" /> Episodes
        </h2>
        {seasons.length > 1 && (
          <div className="flex gap-2 flex-wrap">
            {seasons.map((s, i) => (
              <button
                key={s.season_id}
                onClick={() => setActiveIdx(i)}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-marquee font-semibold transition ${
                  i === activeIdx
                    ? 'bg-red-500 text-white'
                    : 'bg-ink-800 text-cream/70 hover:bg-ink-700'
                }`}
              >
                {s.title || `Season ${s.season_number}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {episodes.length === 0 ? (
        <p className="text-cream/40 text-sm uppercase tracking-marquee">No episodes available.</p>
      ) : (
        <div className="space-y-2">
          {episodes.map((e) => (
            <Link
              key={e.episode_id}
              to={`/watch/${e.episode_id}`}
              className="flex items-center gap-4 p-4 card hover:border-red-500/40 hover:bg-ink-800 transition-all group"
            >
              <div className="text-3xl font-display text-cream/30 group-hover:text-red-500 transition-colors w-14 flex-shrink-0 tabular-nums">
                {String(e.episode_number).padStart(2, '0')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate text-sm">{e.title}</div>
                <div className="text-xs text-cream/40 flex items-center gap-1 mt-1 uppercase tracking-marquee">
                  <Clock className="w-3 h-3" />
                  {fmt(e.duration_seconds)}
                </div>
              </div>
              <div className="w-9 h-9 rounded-sm bg-ink-700 group-hover:bg-red-500 flex items-center justify-center transition-colors flex-shrink-0">
                <Play className="w-4 h-4 fill-current text-cream translate-x-px" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
