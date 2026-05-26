import { useEffect, useState } from 'react'
import api from '../api.js'
import { useAuth } from '../store.js'
import HeroSection from '../components/HeroSection.jsx'
import Carousel from '../components/Carousel.jsx'

export default function Home() {
  const profile = useAuth((s) => s.profile)
  const [trending, setTrending] = useState([])
  const [allContent, setAllContent] = useState([])
  const [continueWatching, setContinueWatching] = useState([])
  const [recommendations, setRecommendations] = useState([])

  useEffect(() => {
    api.get('/content/trending').then(({ data }) => setTrending(data || []))
    api.get('/content', { params: { limit: 30 } }).then(({ data }) => setAllContent(data || []))
    if (profile) {
      api.get(`/profiles/${profile.profile_id}/history`).then(({ data }) => {
        const seen = new Set()
        const unique = (data || []).filter((row) => {
          if (seen.has(row.content_id) || row.is_completed) return false
          seen.add(row.content_id)
          return true
        }).slice(0, 12).map((row) => ({
          content_id: row.content_id,
          title: row.content_title,
          poster_url: row.poster_url,
          backdrop_url: row.backdrop_url,
          content_type: row.content_type,
          total_seasons: 1,
          release_year: '',
        }))
        setContinueWatching(unique)
      })
      api.get(`/profiles/${profile.profile_id}/recommendations`).then(({ data }) => setRecommendations(data || []))
    }
  }, [profile])

  const hero = trending[0] || allContent[0]
  const action = allContent.filter((c) =>
    (c.genres || '').toLowerCase().includes('action')
  )
  const drama = allContent.filter((c) =>
    (c.genres || '').toLowerCase().includes('drama')
  )
  const scifi = allContent.filter((c) =>
    (c.genres || '').toLowerCase().includes('sci-fi') || (c.genres || '').toLowerCase().includes('fantasy')
  )

  return (
    <div>
      <HeroSection content={hero} />
      <Carousel title="Trending Now" items={trending} />
      {continueWatching.length > 0 && (
        <Carousel title="Continue Watching" items={continueWatching} />
      )}
      {recommendations.length > 0 && (
        <Carousel title="Picked for You" items={recommendations} />
      )}
      <Carousel title="Drama Essentials"   items={drama} />
      <Carousel title="Sci-Fi & Fantasy"   items={scifi} />
      <Carousel title="Action & Thriller"  items={action} />
      <Carousel title="All Titles"         items={allContent} />
    </div>
  )
}
