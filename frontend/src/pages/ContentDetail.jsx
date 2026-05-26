import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Play, Plus, Check, Star, ChevronLeft } from 'lucide-react'
import api from '../api.js'
import { useAuth } from '../store.js'
import EpisodeList from '../components/EpisodeList.jsx'
import RatingWidget from '../components/RatingWidget.jsx'
import ContentArt from '../components/ContentArt.jsx'

export default function ContentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const [content, setContent] = useState(null)
  const [comment, setComment] = useState('')
  const [inWatchlist, setInWatchlist] = useState(false)
  const [myRating, setMyRating] = useState(0)

  const load = async () => {
    const { data } = await api.get(`/content/${id}`)
    setContent(data)
  }
  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (!profile) return
    api.get(`/watchlist/${profile.profile_id}`).then(({ data }) => {
      setInWatchlist(!!data?.find((w) => w.content_id === Number(id)))
    })
  }, [profile, id])

  if (!content) return <div className="p-12"><div className="skeleton h-96" /></div>

  const firstEpisode = content.seasons?.[0]?.episodes?.[0]

  const play = () => {
    if (firstEpisode) navigate(`/watch/${firstEpisode.episode_id}`)
  }

  const toggleWatchlist = async () => {
    if (!profile) return
    if (inWatchlist) {
      await api.delete(`/watchlist/${profile.profile_id}/${id}`)
      setInWatchlist(false)
    } else {
      await api.post(`/watchlist/${profile.profile_id}/${id}`)
      setInWatchlist(true)
    }
  }

  const rate = async (score) => {
    if (!profile) return
    setMyRating(score)
    await api.post(`/ratings/${profile.profile_id}/${id}`, { score })
    load()
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!profile || !comment.trim()) return
    await api.post(`/comments/${profile.profile_id}/${id}`, { comment_text: comment })
    setComment('')
    load()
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
              <span className="text-cream/60">{content.release_year}</span>
              {content.content_type === 'series' && (
                <span className="text-cream/60">{content.total_seasons} season{content.total_seasons > 1 ? 's' : ''}</span>
              )}
              {content.avg_rating && (
                <span className="flex items-center gap-1 text-red-400 font-medium">
                  <Star className="w-4 h-4 fill-current" />
                  {Number(content.avg_rating).toFixed(1)}
                  <span className="text-cream/40 font-normal">({content.rating_count})</span>
                </span>
              )}
            </div>
            <h1 className="font-display text-6xl md:text-7xl leading-[0.9] text-balance tracking-marquee">{content.title}</h1>
            {content.genres && <p className="text-red-400/80 tracking-marquee uppercase text-xs">{content.genres.split(', ').join('  ·  ')}</p>}
            <p className="text-cream/80 text-lg leading-relaxed max-w-3xl">{content.description}</p>

            {content.main_actors && (
              <div className="text-sm text-cream/70">
                <span className="text-cream/40">Starring: </span>{content.main_actors}
              </div>
            )}
            {content.directors && (
              <div className="text-sm text-cream/70">
                <span className="text-cream/40">Directed by: </span>{content.directors}
              </div>
            )}

            <div className="flex items-center gap-3 pt-3 flex-wrap">
              <button onClick={play} className="btn-primary">
                <Play className="w-4 h-4 fill-current" /> Play
              </button>
              <button onClick={toggleWatchlist} className="btn-ghost">
                {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {inWatchlist ? 'In watchlist' : 'My list'}
              </button>
            </div>

            <div className="pt-4">
              <div className="text-xs uppercase tracking-wider text-cream/50 mb-2">Your rating</div>
              <RatingWidget value={myRating} onChange={rate} />
            </div>
          </div>
        </div>

        <EpisodeList seasons={content.seasons || []} />

        {/* Cast */}
        {content.cast?.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-3xl md:text-4xl tracking-marquee mb-5 flex items-center gap-3">
              <span className="inline-block w-2.5 h-7 bg-red-500" /> Cast & Crew
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {content.cast.map((c) => (
                <div key={`${c.person_id}-${c.role_name}`} className="card p-4">
                  <div className="text-xs uppercase text-red-400 tracking-wider">{c.role_name}</div>
                  <div className="font-medium mt-1">{c.full_name}</div>
                  {c.character_name && <div className="text-sm text-cream/60 mt-1">as {c.character_name}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Comments */}
        <section className="mt-12 mb-16">
          <h2 className="font-display text-3xl md:text-4xl tracking-marquee mb-5 flex items-center gap-3">
            <span className="inline-block w-2.5 h-7 bg-red-500" /> Discussion
          </h2>
          <form onSubmit={submitComment} className="card p-4 mb-6">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="input min-h-[80px] resize-none"
            />
            <div className="flex justify-end mt-3">
              <button type="submit" className="btn-primary" disabled={!comment.trim()}>Post comment</button>
            </div>
          </form>
          <div className="space-y-3">
            {(content.comments || []).map((c) => (
              <div key={c.comment_id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-red-400">{c.profile_name}</div>
                  <div className="text-xs text-cream/40">{new Date(c.created_at).toLocaleString()}</div>
                </div>
                <p className="text-cream/80">{c.comment_text}</p>
              </div>
            ))}
            {(!content.comments || content.comments.length === 0) && (
              <div className="text-center py-8 text-cream/40">Be the first to comment.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
