import { useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay } from 'react-icons/fi'

// Apni images: public/banners/ me rakhein aur image: '/banners/1.jpg' likhein
const url = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`
const slides = [
  { image: url('1441986300917-64674bd600d8'), tag: 'New arrivals', title: 'Explore Our New Collection', text: 'Discover everyday essentials and the latest arrivals, all in one place.' },
  { image: url('1505740420928-5e560c06d30e'), tag: 'Gadgets', title: 'Electronics & Accessories', text: 'Explore the latest gadgets and accessories at great prices.' },
  { image: url('1523275335684-37898b6baf30'), tag: 'For your home', title: 'Home Appliances & More', text: 'Explore practical appliances and everyday essentials for your home.' },
]
const round = 'grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 backdrop-blur transition hover:border-sun hover:bg-sun hover:text-ink'

export default function Slider() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const startX = useRef(null)
  const go = n => setIndex((n + slides.length) % slides.length)

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setIndex(i => (i + 1) % slides.length), 5000)
    return () => clearTimeout(t)
  }, [index, paused])

  const swipeEnd = e => {
    const distance = e.changedTouches[0].clientX - startX.current
    if (Math.abs(distance) > 50) go(index + (distance < 0 ? 1 : -1))
  }

  return (
    <section className="relative h-[520px] overflow-hidden rounded-[2rem] bg-ink text-white md:h-[560px]"
      aria-roledescription="carousel" onTouchStart={e => (startX.current = e.touches[0].clientX)} onTouchEnd={swipeEnd}>
      <style>{'@keyframes fill { from { width: 0 } to { width: 100% } }'}</style>

      {slides.map((s, i) => {
        const active = i === index
        return (
          <div key={s.title} inert={!active} className={`absolute inset-0 transition-opacity duration-1000 ${active ? 'opacity-100' : 'opacity-0'}`}>
            <img src={s.image} alt="" onError={e => (e.target.style.display = 'none')}
              className={`size-full object-cover transition-transform duration-[7000ms] ${active ? 'scale-110' : 'scale-100'}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20 md:bg-gradient-to-r md:from-ink md:via-ink/75 md:to-transparent" />
            <div className={`absolute inset-0 flex max-w-2xl flex-col items-start justify-end p-6 pb-32 transition duration-700 md:justify-center md:p-16 ${active ? 'translate-y-0' : 'translate-y-6'}`}>
              <span className="rounded-full bg-sun px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-ink">{s.tag}</span>
              <h1 className="mt-4 text-3xl leading-tight sm:text-5xl md:text-6xl">{s.title}</h1>
              <p className="mt-4 max-w-md text-white/80 sm:text-lg">{s.text}</p>
              <a href="#products" className="btn-sun mt-6 rounded-full! px-7! py-3!">Shop now <FiArrowRight /></a>
            </div>
          </div>
        )
      })}

      <div className="absolute inset-x-6 bottom-6 flex items-center gap-4 md:inset-x-16">
        <p className="text-sm font-bold"><span className="text-2xl text-sun">{index + 1}</span> / {slides.length}</p>
        <div className="flex flex-1 gap-2 md:max-w-xs">
          {slides.map((s, i) => (
            <button key={s.title} aria-label={`Slide ${i + 1}`} onClick={() => go(i)} className="flex-1 cursor-pointer py-3">
              <span className="block h-1 overflow-hidden rounded-full bg-white/30">
                {i === index
                  ? <span key={`${index}-${paused}`} className="block h-full bg-sun" style={{ animation: paused ? 'none' : 'fill 5s linear', width: '100%' }} />
                  : <span className={`block h-full ${i < index ? 'w-full bg-white' : 'w-0'}`} />}
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <button className={round} aria-label={paused ? 'Play slider' : 'Pause slider'} onClick={() => setPaused(!paused)}>{paused ? <FiPlay /> : <FiPause />}</button>
          <button className={`${round} max-sm:hidden!`} aria-label="Previous slide" onClick={() => go(index - 1)}><FiArrowLeft /></button>
          <button className={`${round} max-sm:hidden!`} aria-label="Next slide" onClick={() => go(index + 1)}><FiArrowRight /></button>
        </div>
      </div>
    </section>
  )
}