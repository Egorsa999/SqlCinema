import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize, SkipForward, SkipBack } from 'lucide-react'
import ContentArt from './ContentArt.jsx'

const fmt = (s) => {
  if (!isFinite(s)) return '0:00'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`
}

// Fake video player UI: progresses a virtual playhead at 1x speed when playing.
// `content` (optional) drives the CSS-only backdrop art when not playing.
export default function VideoPlayer({ duration = 0, initialProgress = 0, onProgress, content }) {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(Math.min(initialProgress, duration))
  const lastReport = useRef(initialProgress)

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(p + 1, duration)
        if (next >= duration) setPlaying(false)
        return next
      })
    }, 1000)
    return () => clearInterval(t)
  }, [playing, duration])

  useEffect(() => {
    if (Math.abs(progress - lastReport.current) >= 5 || (duration > 0 && progress === duration)) {
      lastReport.current = progress
      onProgress?.(progress, duration > 0 && progress >= duration)
    }
  }, [progress, duration, onProgress])

  useEffect(() => () => onProgress?.(lastReport.current, false), [onProgress])

  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    setProgress(Math.floor(pct * duration))
  }

  const pct = duration > 0 ? (progress / duration) * 100 : 0

  return (
    <div className="relative aspect-video w-full bg-ink-950 rounded-sm overflow-hidden border border-ink-700 shadow-card">
      <div className="absolute inset-0 opacity-70">
        <ContentArt content={content || {}} variant="backdrop" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/30" />

      {/* Center play */}
      <button
        onClick={() => setPlaying((p) => !p)}
        className="absolute inset-0 flex items-center justify-center group"
        aria-label={playing ? 'Pause' : 'Play'}
      >
        <div className="w-24 h-24 rounded-full bg-red-500/20 border border-red-500/40 backdrop-blur-md group-hover:bg-red-500/40 group-hover:scale-110 transition-all flex items-center justify-center">
          {playing
            ? <Pause className="w-10 h-10 fill-red-400 text-red-400" />
            : <Play  className="w-10 h-10 fill-red-400 text-red-400 translate-x-0.5" />}
        </div>
      </button>

      {/* Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 p-5 space-y-3">
        <div className="text-xs text-cream/60 tracking-wider uppercase">Now Playing · SQL CINEMA Demo</div>
        <div
          className="h-1.5 bg-ink-700 rounded-full cursor-pointer relative group"
          onClick={seek}
        >
          <div
            className="absolute inset-y-0 left-0 bg-red-500 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-red-400 rounded-full -ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-glow"
            style={{ left: `${pct}%` }}
          />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <button onClick={() => setPlaying((p) => !p)} className="hover:text-red-400">
            {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
          </button>
          <button onClick={() => setProgress((p) => Math.max(0, p - 10))} className="hover:text-red-400">
            <SkipBack className="w-5 h-5" />
          </button>
          <button onClick={() => setProgress((p) => Math.min(duration, p + 10))} className="hover:text-red-400">
            <SkipForward className="w-5 h-5" />
          </button>
          <button onClick={() => setMuted((m) => !m)} className="hover:text-red-400">
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <span className="text-xs text-cream/70 tabular-nums">
            {fmt(progress)} <span className="text-cream/40">/ {fmt(duration)}</span>
          </span>
          <div className="flex-1" />
          <button className="hover:text-red-400">
            <Maximize className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
