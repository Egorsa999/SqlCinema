import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, AlertCircle } from 'lucide-react'
import api, { apiError } from '../api.js'
import { useAuth } from '../store.js'
import VideoPlayer from '../components/VideoPlayer.jsx'

export default function Watch() {
  const { episodeId } = useParams()
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const [allowed, setAllowed] = useState(null)
  const [episodeMeta, setEpisodeMeta] = useState(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!profile) return
    api.get(`/watch/access/${profile.profile_id}/${episodeId}`)
       .then(({ data }) => setAllowed(data.allowed))
       .catch(() => setAllowed(false))
  }, [profile, episodeId])

  useEffect(() => {
    if (!profile || allowed !== true) return
    api.get(`/watch/${profile.profile_id}/${episodeId}`)
       .then(({ data }) => setProgress(data.progress_seconds || 0))
    api.get(`/content/episode/${episodeId}`)
       .then(({ data }) => setEpisodeMeta(data))
       .catch(() => {})
  }, [profile, allowed, episodeId])

  const onProgress = useCallback(async (sec, done) => {
    if (!profile) return
    try {
      await api.post(`/watch/${profile.profile_id}/${episodeId}`, {
        progress_seconds: Math.floor(sec),
        is_completed: done,
      })
    } catch (e) {
      setError(apiError(e, 'Failed to save watch progress.'))
    }
  }, [profile, episodeId])

  if (allowed === null) return <div className="p-12"><div className="skeleton h-96" /></div>
  if (allowed === false) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center px-6">
        <div className="max-w-md">
          <h1 className="font-display text-4xl mb-3">Access denied</h1>
          <p className="text-cream/60 mb-6">
            Your subscription may be inactive, or this content isn't allowed for the current profile.
          </p>
          <button onClick={() => navigate('/account')} className="btn-primary">Manage subscription</button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 md:px-12 pt-6 max-w-7xl mx-auto">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>

      <VideoPlayer
        duration={episodeMeta?.duration_seconds || 1800}
        initialProgress={progress}
        onProgress={onProgress}
        content={episodeMeta ? {
          content_id: episodeMeta.content_id,
          title: episodeMeta.content_title,
          content_type: episodeMeta.content_type,
        } : null}
      />

      {episodeMeta && (
        <div className="mt-6 space-y-1">
          <div className="text-xs text-red-500 uppercase tracking-marquee">
            {episodeMeta.content_title}  ·  S{episodeMeta.season_number}E{episodeMeta.episode_number}
          </div>
          <h1 className="font-display text-4xl md:text-5xl tracking-marquee">{episodeMeta.episode_title}</h1>
          {episodeMeta.description && (
            <p className="text-cream/70 mt-2 max-w-3xl">{episodeMeta.description}</p>
          )}

          {(episodeMeta.audio_tracks?.length > 0 || episodeMeta.subtitles?.length > 0) && (
            <div className="mt-6 grid sm:grid-cols-2 gap-4 max-w-3xl">
              {episodeMeta.audio_tracks?.length > 0 && (
                <div className="card p-4">
                  <div className="text-xs uppercase tracking-wider text-cream/50 mb-2">Audio tracks</div>
                  <ul className="space-y-1 text-sm">
                    {episodeMeta.audio_tracks.map((a, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{a.name}{a.is_original ? ' (Original)' : ''}</span>
                        <span className="text-cream/40">{a.studio || '—'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {episodeMeta.subtitles?.length > 0 && (
                <div className="card p-4">
                  <div className="text-xs uppercase tracking-wider text-cream/50 mb-2">Subtitles</div>
                  <ul className="space-y-1 text-sm">
                    {episodeMeta.subtitles.map((s, i) => (
                      <li key={i}>{s.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 text-sm text-red-300 px-3 py-2 bg-red-500/10 border border-red-500/30">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}
    </div>
  )
}
