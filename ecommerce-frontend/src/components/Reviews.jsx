import { useEffect, useRef, useState } from 'react'
import { FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import api from '../services/api'

export default function Reviews() {
  const [list, setList] = useState([])
  const trackRef = useRef(null)

  useEffect(() => {
    api.get('/Feedback/public').then(r => setList(r.data)).catch(() => {})
  }, [])

  const scroll = direction => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.85,
      behavior: 'smooth',
    })
  }

  if (!list.length) return null

  return (
<section className="relative mt-20 overflow-hidden rounded-3xl bg-ink px-6 py-12 text-white shadow-2xl sm:px-10 lg:px-12">
  {/* Subtle Ambient Amber Glow */}
  <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-amber-500/15 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-amber-400/10 blur-3xl" />

  {/* Header */}
  <div className="relative mb-10 flex flex-wrap items-end justify-between gap-6">
    <div>
      <span className="mb-3 inline-block text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
        Testimonials
      </span>

      <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        What Our <span className="text-amber-400">Customers</span> Say
      </h2>

      <p className="mt-2 text-sm text-gray-400">
        Real experiences shared by people who shop with us.
      </p>
    </div>

    {/* Navigation Buttons */}
    <div className="flex gap-2.5">
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Previous reviews"
        className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition-all hover:border-amber-400 hover:bg-amber-400 hover:text-gray-950"
      >
        <FiChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Next reviews"
        className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition-all hover:border-amber-400 hover:bg-amber-400 hover:text-gray-950"
      >
        <FiChevronRight size={20} />
      </button>
    </div>
  </div>

  {/* Cards Track */}
  <div
    ref={trackRef}
    className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3"
    style={{ scrollbarWidth: 'none' }}
  >
    {list.map((f) => (
      <article
        key={f.id}
        className="group flex min-h-64 w-[88%] shrink-0 snap-start flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm transition-all duration-300 hover:border-amber-400/50 hover:bg-white/[0.07] sm:w-[48%] lg:w-[32%]"
      >
        {/* Top Row: Stars & Quote */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <FiStar
                key={n}
                size={16}
                className={
                  n <= Number(f.rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-700'
                }
              />
            ))}
          </div>

          <span className="font-serif text-4xl leading-none text-amber-400/30 transition-colors group-hover:text-amber-400/60">
            &ldquo;
          </span>
        </div>

        {/* Review Message */}
        <p className="mb-8 flex-1 text-sm leading-7 text-gray-300">
          {f.message}
        </p>

        {/* Customer Info */}
        <div className="flex items-center gap-3.5 border-t border-white/10 pt-5">
          <div className="grid size-11 shrink-0 place-items-center rounded-full bg-amber-400 text-base font-extrabold text-gray-950">
            {f.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-white">
              {f.name || 'Customer'}
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">
              Verified Buyer
            </p>
          </div>
        </div>
      </article>
    ))}
  </div>
</section>
  )
}
