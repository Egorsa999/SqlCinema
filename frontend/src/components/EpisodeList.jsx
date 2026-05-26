import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Clock } from 'lucide-react'

const formatDuration = (seconds) => {
  if (!seconds) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function EpisodeList({ seasons = [] }) {
  const [activeIdx, setActiveIdx] = useState(0)
  if (seasons.length === 0) return null
  const active = seasons[activeIdx]

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6">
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
      <div className="space-y-2">
        {(active.episodes || []).map((e) => (
          <Link
            key={e.episode_id}
            to={`/watch/${e.episode_id}`}
            className="flex items-center gap-4 p-4 card hover:border-red-500/40 hover:bg-ink-800 transition-all group"
          >
            <div className="text-3xl font-display text-cream/30 group-hover:text-red-500 transition-colors w-12 flex-shrink-0">
              {String(e.episode_number).padStart(2, '0')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{e.title}</div>
              <div className="text-xs text-cream/40 flex items-center gap-1 mt-1">
                <Clock className="w-3 h-3" />
                {formatDuration(e.duration_seconds)}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-ink-700 group-hover:bg-red-500 flex items-center justify-center transition-colors">
              <Play className="w-4 h-4 fill-current text-cream group-hover:text-ink-950" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
