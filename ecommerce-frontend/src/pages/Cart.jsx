import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft, FiDollarSign, FiUser } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api, { errorText, money } from '../services/api'
import { ErrorBox, Picture } from '../components/ui'

const sizeList = s => (s || '').split(',').map(x => x.trim()).filter(Boolean)
const qtyButton = 'grid size-9 cursor-pointer place-items-center rounded-full hover:bg-sun disabled:opacity-30 disabled:hover:bg-transparent'

export default function Cart() {
  const { items, setQty, setSize, remove, clear, total, count } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const order = async e => {
    e.preventDefault()
    const form = new FormData(e.target)
    if (items.some(i => sizeList(i.size).length && !sizeList(i.size).includes(i.selectedSize)))
      return setError('Please select a size for every product that has sizes.')
    setBusy(true); setError('')
    try {
      await api.post('/Orders', {
        shippingAddress: form.get('address'),
        phone: form.get('phone'),
        items: items.map(i => ({ productId: i.id, quantity: i.qty, size: i.selectedSize || null })),
      })
      clear()
      navigate('/orders')
    } catch (err) { setError(errorText(err)) }
    setBusy(false)
  }

  if (!items.length) return (
    <div className="mx-auto max-w-md rounded-3xl border border-dashed border-ink/20 py-16 text-center">
      <FiShoppingBag className="mx-auto size-14 text-sun" />
      <h1 className="my-4 text-3xl">Your cart is empty</h1>
      <Link to="/" className="btn">Shop now</Link>
    </div>
  )

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Shopping cart</h1>
          <p className="text-ink/60">{count} {count === 1 ? 'item' : 'items'}</p>
        </div>
        <Link to="/" className="flex items-center gap-2 font-bold"><FiArrowLeft /> Continue shopping</Link>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {items.map(i => (
            <li key={i.id} className="flex gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/10">
              <Picture path={i.imageUrl} alt={i.name} className="size-24 shrink-0 rounded-2xl sm:size-32" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg">{i.name}</h2>
                    <p className="text-sm text-ink/60">{money(i.price)} each</p>
                  </div>
                  <button className="h-fit cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-ink hover:text-white" onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`}><FiTrash2 /></button>
                </div>

                {sizeList(i.size).length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={`${i.name} size`}>
                    <span className="text-sm font-bold">Size:</span>
                    {sizeList(i.size).map(s => (
                      <button type="button" key={s} aria-pressed={i.selectedSize === s} onClick={() => { setSize(i.id, s); setError('') }}
                        className={`min-w-10 cursor-pointer rounded-lg border px-3 py-1 text-sm font-bold ${i.selectedSize === s ? 'border-ink bg-ink text-white' : 'border-ink/20 hover:border-sun'}`}>{s}</button>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 rounded-full bg-ink/5 p-1">
                    <button className={qtyButton} aria-label="Decrease quantity" disabled={i.qty <= 1} onClick={() => setQty(i.id, i.qty - 1)}><FiMinus /></button>
                    <span className="w-6 text-center font-bold">{i.qty}</span>
                    <button className={qtyButton} aria-label="Increase quantity" disabled={i.qty >= Math.min(i.stock, 100)} onClick={() => setQty(i.id, i.qty + 1)}><FiPlus /></button>
                  </div>
                  <p className="text-xl font-extrabold">{money(i.price * i.qty)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-ink/10 lg:sticky lg:top-24">
          <div className="bg-ink p-6 text-white">
            <h2 className="text-xl">Order summary</h2>
            <p className="mt-4 flex justify-between text-white/70"><span>Items</span><span>{count}</span></p>
            <p className="mt-2 flex justify-between border-t border-white/20 pt-3 text-2xl font-extrabold"><span>Total</span><span className="text-sun">{money(total)}</span></p>
          </div>

          <div className="space-y-4 p-6">
            {!user ? (
              <>
                <p className="text-ink/70">Please log in to place your order.</p>
                <Link to="/login" state={{ from: '/cart' }} className="btn-sun w-full"><FiUser /> Login to order</Link>
              </>
            ) : (
              <form onSubmit={order} className="space-y-4">
                <label className="block text-sm font-bold">Mobile number
                  <input className="input mt-1 font-normal" name="phone" type="tel" inputMode="tel" pattern="(\+92|0)3[0-9]{9}" title="03XXXXXXXXX" placeholder="03XXXXXXXXX" required />
                </label>
                <label className="block text-sm font-bold">Shipping address
                  <textarea className="input mt-1 font-normal" name="address" rows="3" maxLength="500" placeholder="House, street, area, city" required />
                </label>
                <ErrorBox text={error} />
                <button className="btn-sun w-full py-3!" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
                <p className="flex items-center justify-center gap-2 text-sm text-ink/60"><FiDollarSign /> Cash on delivery</p>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}