import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Play, Plus, Check, Star, ChevronLeft, AlertCircle, Loader2 } from 'lucide-react'
import api, { apiError } from '../api.js'
import { useAuth } from '../store.js'
import EpisodeList from '../components/EpisodeList.jsx'
import RatingWidget from '../components/RatingWidget.jsx'
import ContentArt from '../components/ContentArt.jsx'

export default function ContentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const [content, setContent] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState('')
  const [commentLoading, setCommentLoading] = useState(false)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [watchlistLoading, setWatchlistLoading] = useState(false)
  const [myRating, setMyRating] = useState(0)
  const [ratingError, setRatingError] = useState('')

  const load = async () => {
    setLoadError('')
    try {
      const { data } = await api.get(`/content/${id}`)
      setContent(data)
    } catch (err) {
      setLoadError(apiError(err, 'Failed to load content details.'))
    }
  }

  useEffect(() => { load() }, [id])

  // Load watchlist status and existing rating when profile is available
  useEffect(() => {
    if (!profile) return
    api.get(`/watchlist/${profile.profile_id}`)
      .then(({ data }) => setInWatchlist(!!data?.find((w) => w.content_id === Number(id))))
      .catch(() => {})

    api.get(`/ratings/${profile.profile_id}/${id}`)
      .then(({ data }) => { if (data?.score) setMyRating(data.score) })
      .catch(() => {})
  }, [profile, id])

  if (loadError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] flex-col gap-4 px-6">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <p className="text-cream/60">{loadError}</p>
        <button onClick={load} className="btn-ghost">Try again</button>
      </div>
    )
  }

  if (!content) {
    return (
      <div className="p-12 space-y-4">
        <div className="skeleton h-[60vh]" />
        <div className="skeleton h-8 w-1/3" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    )
  }

  const firstEpisode = content.seasons?.[0]?.episodes?.[0]

  const play = () => {
    if (firstEpisode) navigate(`/watch/${firstEpisode.episode_id}`)
  }

  const toggleWatchlist = async () => {
    if (!profile) return
    setWatchlistLoading(true)
    try {
      if (inWatchlist) {
        await api.delete(`/watchlist/${profile.profile_id}/${id}`)
        setInWatchlist(false)
      } else {
        await api.post(`/watchlist/${profile.profile_id}/${id}`)
        setInWatchlist(true)
      }
    } catch {
      // watchlist toggle failure is non-critical, ignore silently
    } finally {
      setWatchlistLoading(false)
    }
  }

  const rate = async (score) => {
    if (!profile) return
    setRatingError('')
    setMyRating(score)
    try {
      await api.post(`/ratings/${profile.profile_id}/${id}`, { score })
      load()
    } catch (err) {
      setRatingError(apiError(err, 'Could not save rating.'))
      setMyRating(myRating) // revert
    }
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!profile || !comment.trim()) return
    setCommentError('')
    setCommentLoading(true)
    try {
      await api.post(`/comments/${profile.profile_id}/${id}`, { comment_text: comment.trim() })
      setComment('')
      load()
    } catch (err) {
      setCommentError(apiError(err, 'Could not post comment. Please try again.'))
    } finally {
      setCommentLoading(false)
    }
  }

  return (
    <div>
      {/* hero */}
      <div className="relative h-[60vh] min-h-[420px]">
        <ContentArt content={content} variant="hero" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 70% at 25% 35%, rgba(94,130,40,0.28) 0%, rgba(15,26,10,0.0) 65%), radial-gradient(50% 60% at 80% 90%, rgba(230,48,48,0.16) 0%, rgba(15,26,10,0.0) 70%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/80 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 z-10 btn-ghost"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="relative px-6 lg:px-16 -mt-40 z-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8 mb-12">
          <div className="w-48 md:w-64 aspect-[2/3] rounded-sm shadow-card flex-shrink-0 overflow-hidden">
            <ContentArt content={content} variant="poster" />
          </div>
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              {content.age_rating && <span className="badge">{content.age_rating}</span>}
              <span className="text-cream/60 text-sm">{content.release_year}</span>
              {content.content_type === 'series' && (
                <span className="text-cream/60 text-sm">{content.total_seasons} season{content.total_seasons > 1 ? 's' : ''}</span>
              )}
              {content.avg_rating && (
                <span className="flex items-center gap-1 text-red-400 font-medium text-sm">
                  <Star className="w-4 h-4 fill-current" />
                  {Number(content.avg_rating).toFixed(1)}
                  <span className="text-cream/40 font-normal">({content.rating_count})</span>
                </span>
              )}
            </div>

            <h1 className="font-display text-6xl md:text-7xl leading-[0.9] text-balance tracking-marquee">{content.title}</h1>

            {content.genres && (
              <p className="text-red-400/80 tracking-marquee uppercase text-xs">
                {content.genres.split(', ').join('  ·  ')}
              </p>
            )}

            <p className="text-cream/80 text-base md:text-lg leading-relaxed max-w-3xl">{content.description}</p>

            {content.main_actors && (
              <div className="text-sm text-cream/70">
                <span className="text-cream/40">Starring </span>{content.main_actors}
              </div>
            )}
            {content.directors && (
              <div className="text-sm text-cream/70">
                <span className="text-cream/40">Directed by </span>{content.directors}
              </div>
            )}

            <div className="flex items-center gap-3 pt-3 flex-wrap">
              <button onClick={play} className="btn-primary" disabled={!firstEpisode}>
                <Play className="w-4 h-4 fill-current" /> Play
              </button>
              <button
                onClick={toggleWatchlist}
                disabled={watchlistLoading}
                className="btn-ghost"
              >
                {watchlistLoading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {inWatchlist ? 'In My List' : 'My List'}
              </button>
            </div>

            <div className="pt-4">
              <div className="text-xs uppercase tracking-wider text-cream/50 mb-2">Your rating</div>
              <RatingWidget value={myRating} onChange={rate} />
              {ratingError && <p className="text-red-400 text-xs mt-1">{ratingError}</p>}
            </div>
          </div>
        </div>

        {/* Episodes */}
        <EpisodeList seasons={content.seasons || []} contentType={content.content_type} />

        {/* Cast & Crew */}
        {content.cast?.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-3xl md:text-4xl tracking-marquee mb-5 flex items-center gap-3">
              <span className="inline-block w-2.5 h-7 bg-red-500" /> Cast & Crew
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {content.cast.map((c) => (
                <div key={`${c.person_id}-${c.role_name}`} className="card p-4">
                  <div className="text-[10px] uppercase text-red-400 tracking-marquee">{c.role_name}</div>
                  <div className="font-medium mt-1 text-sm">{c.full_name}</div>
                  {c.character_name && (
                    <div className="text-xs text-cream/50 mt-1">as {c.character_name}</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Comments / Discussion */}
        <section className="mt-12 mb-16">
          <h2 className="font-display text-3xl md:text-4xl tracking-marquee mb-5 flex items-center gap-3">
            <span className="inline-block w-2.5 h-7 bg-red-500" /> Discussion
          </h2>

          {profile ? (
            <form onSubmit={submitComment} className="card p-4 mb-6" noValidate>
              <textarea
                value={comment}
                onChange={(e) => { setComment(e.target.value); setCommentError('') }}
                placeholder="Share your thoughts…"
                className={`input min-h-[80px] resize-none${commentError ? ' border-red-500' : ''}`}
              />
              {commentError && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {commentError}
                </p>
              )}
              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!comment.trim() || commentLoading}
                >
                  {commentLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="card p-4 mb-6 text-cream/50 text-sm">
              <a href="/auth/login" className="text-red-400 hover:underline">Sign in</a> to join the discussion.
            </div>
          )}

          <div className="space-y-3">
            {(content.comments || []).map((c) => (
              <div key={c.comment_id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-display text-base tracking-wide text-red-400">{c.profile_name}</div>
                  <div className="text-xs text-cream/40">{new Date(c.created_at).toLocaleString()}</div>
                </div>
                <p className="text-cream/80 text-sm leading-relaxed">{c.comment_text}</p>
              </div>
            ))}
            {(!content.comments || content.comments.length === 0) && (
              <div className="text-center py-10 text-cream/30 text-sm uppercase tracking-marquee">
                No comments yet — be the first
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
