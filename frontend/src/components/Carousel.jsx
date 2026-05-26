import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ContentCard from './ContentCard.jsx'

export default function Carousel({ title, items = [], size = 'md' }) {
  const scroller = useRef(null)
  const scroll = (dir) => {
    if (!scroller.current) return
    scroller.current.scrollBy({ left: dir * scroller.current.clientWidth * 0.85, behavior: 'smooth' })
  }

  if (!items || items.length === 0) return null

  return (
    <section className="my-10 px-6 lg:px-12 relative">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-3xl md:text-4xl tracking-marquee flex items-center gap-3">
          <span className="inline-block w-2.5 h-7 bg-red-500" />
          {title}
        </h2>
        <div className="hidden md:flex items-center gap-2">
          <button onClick={() => scroll(-1)} className="p-2 rounded-sm bg-ink-800 hover:bg-ink-700 border border-ink-700 hover:border-red-500/60 transition">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll(1)} className="p-2 rounded-sm bg-ink-800 hover:bg-ink-700 border border-ink-700 hover:border-red-500/60 transition">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div ref={scroller} className="flex gap-5 overflow-x-auto hide-scrollbar pb-4 -mx-2 px-2">
        {items.map((c) => (
          <ContentCard key={c.content_id} content={c} size={size} />
        ))}
      </div>
    </section>
  )
}
