import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiSearch, FiShoppingBag, FiTruck, FiDollarSign, FiPackage } from 'react-icons/fi'
import api, { errorText, money } from '../services/api'
import { useCart } from '../context/CartContext'
import Slider from '../components/Slider'
import Reviews from '../components/Reviews'
import { Loader, ErrorBox, Picture, Pager } from '../components/ui'

const perks = [[FiTruck, 'Home delivery', 'Get your orders delivered to your doorstep.'], [FiDollarSign, 'Cash on delivery', 'Pay in cash when your order is delivered.'], [FiPackage, 'Order tracking', 'Track your order status in My Orders.']]

export default function Home() {
  const { add } = useCart()
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [filter, setFilter] = useState({ search: '', categoryId: '', page: 1 })
  const [error, setError] = useState('')

  useEffect(() => { api.get('/Categories').then(r => setCategories(r.data)).catch(e => setError(errorText(e))) }, [])
  useEffect(() => {
    let active = true
    const t = setTimeout(() => {
      api.get('/Products', { params: { ...filter, categoryId: filter.categoryId || undefined } })
        .then(r => { if (active) { setData(r.data); setError('') } })
        .catch(e => active && setError(errorText(e)))
    }, 300)
    return () => { active = false; clearTimeout(t) }
  }, [filter])

  return (
    <>
      <Slider />
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
  {perks.map(([Icon, title, text]) => (
    <div
      key={title}
      className="group relative overflow-hidden rounded-2xl
      bg-ink p-4 text-white
      shadow-lg shadow-ink/10
      transition-all duration-500
      hover:-translate-y-1 hover:shadow-xl hover:shadow-sun/20"
    >
      <div className="absolute -right-10 -top-10 size-32 rounded-full
        bg-gradient-to-br from-sun/30 to-transparent blur-2xl
        transition-all duration-500 group-hover:scale-150"
      />

      <div className="relative flex items-center justify-between">
        <div className="flex size-12 items-center justify-center
          rounded-xl bg-gradient-to-br from-sun to-sun/70
          text-white shadow-md shadow-sun/20
          transition-transform duration-300
          group-hover:rotate-[-8deg] group-hover:scale-110"
        >
          <Icon className="size-5" />
        </div>

        <span className="text-3xl font-black text-white/10">+</span>
      </div>

      <div className="relative mt-4">
        <h3 className="text-base font-bold tracking-tight
          transition-colors group-hover:text-sun">
          {title}
        </h3>

        <p className="mt-1 text-sm leading-5 text-white">
          {text}
        </p>
      </div>

      <div className="relative mt-4 h-1 w-full overflow-hidden
        rounded-full bg-white/10">
        <div className="h-full w-1/4 rounded-full bg-gradient-to-r
          from-sun to-white transition-all duration-500
          group-hover:w-full"
        />
      </div>
    </div>
  ))}
</div>
      <div id="products" className="mt-14 flex scroll-mt-24 flex-wrap items-center gap-3">
        <h2 className="mr-auto text-3xl">Our products</h2>
        <label className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3 top-3.5" />
          <input className="input pl-9" placeholder="Search products" value={filter.search}
            onChange={e => setFilter({ ...filter, search: e.target.value, page: 1 })} />
        </label>
      </div>
      <div className="my-6 flex flex-wrap gap-2">
        {[{ id: '', name: 'All' }, ...categories].map(c => (
          <button key={c.id} onClick={() => setFilter({ ...filter, categoryId: c.id, page: 1 })}
            className={`cursor-pointer rounded-lg px-4 py-2 font-semibold ${filter.categoryId === c.id ? 'bg-ink text-white' : 'bg-ink/5 hover:bg-ink/10'}`}>{c.name}</button>
        ))}
      </div>
      <ErrorBox text={error} />
      {!data ? !error && <Loader /> : !data.items.length ? <p>No products found. Try a different search term or category.</p> : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {data.items.map((p) => {
            const isSoldOut = Number(p.stock) <= 0;
            const discount =
              p.oldPrice && p.oldPrice > p.price
                ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
                : 0;

            return (
           <article
  key={p.id}
  className="group relative flex flex-col rounded-3xl bg-white p-2 shadow-sm ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:ring-sun"
>
  <Link to={`/product/${p.id}`} className="relative block overflow-hidden rounded-2xl bg-ink/5">
    <Picture
      path={p.imageUrl}
      alt={p.name}
      className={`aspect-square w-full transition duration-500 group-hover:scale-110 ${isSoldOut ? 'grayscale' : ''}`}
    />
    {isSoldOut ? (
      <span className="absolute inset-x-0 top-0 bg-ink py-2.5 text-center text-xs font-extrabold uppercase tracking-widest text-white sm:text-sm">
        Sold Out
      </span>
    ) : discount > 0 && (
      <span className="absolute left-2 top-2 rounded-full bg-sun px-3 py-1 text-xs font-extrabold text-ink">
        {discount}% OFF
      </span>
    )}
  </Link>

  <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
    <p className="text-[11px] font-bold uppercase tracking-widest text-ink/50">{p.categoryName}</p>
    <Link to={`/product/${p.id}`}>
      <h3 className="mt-1 line-clamp-2 text-sm leading-snug sm:text-lg">{p.name}</h3>
    </Link>

    <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3">
      <strong className="text-lg font-extrabold sm:text-xl">{money(p.price)}</strong>
      {discount > 0 && <del className="text-xs text-ink/40 sm:text-sm">{money(p.oldPrice)}</del>}
    </div>

    <button
      type="button"
      disabled={isSoldOut}
      onClick={() => add(p)}
      className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-ink px-2 py-3 text-xs font-bold text-white transition hover:bg-sun hover:text-ink active:scale-95 disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/40 sm:text-sm"
    >
      <FiShoppingBag size={16} />
      {isSoldOut ? 'Sold Out' : 'Add to cart'}
    </button>
  </div>
</article>
            );
          })}
        </div>
      )}
      {data && <Pager data={data} onPage={page => setFilter({ ...filter, page })} />}
      <Reviews />
    </>
  )
}