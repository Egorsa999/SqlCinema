import { useState } from 'react'
import { Star } from 'lucide-react'

export default function RatingWidget({ value = 0, onChange }) {
  const [hover, setHover] = useState(0)
  const display = hover || value

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange?.(n)}
          className="p-0.5"
          aria-label={`Rate ${n}`}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              n <= display ? 'fill-red-400 text-red-400' : 'text-cream/30'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-cream/60 tabular-nums">{display || '–'}/10</span>
    </div>
  )
}
