import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiShoppingBag, FiArrowLeft, FiArrowRight, FiTruck, FiDollarSign, FiPackage, FiCheck } from 'react-icons/fi'
import api, { errorText, money } from '../services/api'
import { useCart } from '../context/CartContext'
import { Loader, ErrorBox, Picture } from '../components/ui'

const perks = [[FiTruck, 'Home delivery'], [FiDollarSign, 'Cash on delivery'], [FiPackage, 'Order tracking']]

export default function ProductDetail() {
  const { id } = useParams()
  const { add, items } = useCart()
  const [p, setP] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/Products/${id}`)
      .then(r => setP(r.data))
      .catch(e => setError(errorText(e)))
  }, [id])

  if (error) return <ErrorBox text={error} />
  if (!p) return <Loader />

  const inCart = items.find(i => i.id === p.id)?.qty || 0
  const sizes = (p.size || '').split(',').map(s => s.trim()).filter(Boolean)
  const saving = p.oldPrice > p.price ? p.oldPrice - p.price : 0
  const soldOut = p.stock <= 0

  return (
    <section className="py-2 lg:py-6">
      <Link to="/" className="mb-5 inline-flex items-center gap-2 font-bold hover:text-sun"><FiArrowLeft /> Back to products</Link>

      <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <div className="group relative overflow-hidden rounded-3xl bg-ink/5 md:sticky md:top-24">
          <Picture path={p.imageUrl} alt={p.name}
            className={`aspect-square w-full transition duration-700 group-hover:scale-105 ${soldOut ? 'grayscale' : ''}`} />
          {soldOut ? (
            <span className="absolute inset-x-0 top-0 bg-ink py-3 text-center font-extrabold uppercase tracking-widest text-white">Sold Out</span>
          ) : saving > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-sun px-4 py-1.5 text-sm font-extrabold">
              {Math.round((saving / p.oldPrice) * 100)}% OFF
            </span>
          )}
        </div>

        <div>
          <span className="rounded-full bg-sun/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">{p.categoryName}</span>
          <h1 className="mt-4 break-words text-3xl leading-tight sm:text-4xl lg:text-5xl">{p.name}</h1>

          <div className="mt-6 rounded-3xl bg-ink p-6 text-white">
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="text-4xl font-extrabold text-sun">{money(p.price)}</p>
              {saving > 0 && <del className="text-xl text-white/60">{money(p.oldPrice)}</del>}
            </div>
            {saving > 0 && <p className="mt-1 text-white/80">You save {money(saving)}</p>}
            <p className="mt-3 text-sm font-bold">{soldOut ? 'Out of stock' : p.stock < 5 ? `Hurry, only ${p.stock} left!` : `${p.stock} in stock`}</p>
          </div>

          {sizes.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg">Available sizes</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map(s => <span key={s} className="grid h-12 min-w-12 place-items-center rounded-xl border-2 border-ink/15 px-3 font-bold">{s}</span>)}
              </div>
              <p className="mt-2 text-sm text-ink/60">You can choose your size in the cart.</p>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button className="btn-sun flex-1 rounded-2xl! py-4! text-lg" disabled={soldOut || inCart >= p.stock} onClick={() => add(p)}>
              <FiShoppingBag /> {soldOut ? 'Sold out' : 'Add to cart'}
            </button>
            {inCart > 0 && <Link to="/cart" className="btn rounded-2xl! py-4! text-lg">Go to cart <FiArrowRight /></Link>}
          </div>
          {inCart > 0 && <p role="status" className="mt-3 flex items-center gap-2 font-bold"><FiCheck className="text-sun" /> {inCart} in your cart</p>}

          <div className="mt-7 grid grid-cols-3 gap-3">
            {perks.map(([Icon, text]) => (
              <div key={text} className="rounded-2xl border border-ink/10 p-3 text-center">
                <Icon className="mx-auto mb-2 size-6 text-sun" />
                <p className="text-xs font-bold sm:text-sm">{text}</p>
              </div>
            ))}
          </div>

          {p.description && (
            <div className="mt-7 border-t border-ink/10 pt-6">
              <h2 className="text-lg">Description</h2>
              <p className="mt-2 whitespace-pre-line break-words leading-8 text-ink/70">{p.description}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}