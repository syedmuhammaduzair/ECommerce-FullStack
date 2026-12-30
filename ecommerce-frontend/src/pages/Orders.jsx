import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiClock, FiSettings, FiTruck, FiCheckCircle, FiRefreshCw, FiPackage, FiMapPin, FiPhone, FiXCircle } from 'react-icons/fi'
import api, { errorText, money } from '../services/api'
import { Loader, ErrorBox } from '../components/ui'

const steps = [['Pending', 'Order Received', FiClock], ['Processing', 'Preparing', FiSettings],
  ['Shipped', 'Out for Delivery', FiTruck], ['Delivered', 'Delivered', FiCheckCircle]]

// Backend UTC time bhejta hai
const date = d => new Date(d.endsWith('Z') ? d : d + 'Z')
  .toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Orders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => api.get('/Orders/my')
    .then(r => { setOrders(r.data); setError('') }).catch(e => setError(errorText(e))), [])

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [load])

  if (!orders) return error ? <ErrorBox text={error} /> : <Loader />

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink p-6 text-white sm:p-8">
        <div>
          <h1 className="text-3xl">My Orders</h1>
          <p className="mt-1 text-white/70">Track and review your purchases</p>
        </div>
        <button className="btn-sun" onClick={load}><FiRefreshCw /> Refresh</button>
      </header>

      <ErrorBox text={error} />

      {!orders.length && (
        <div className="rounded-3xl border border-dashed border-ink/20 py-16 text-center">
          <FiPackage className="mx-auto size-12 text-sun" />
          <p className="my-4 text-lg font-semibold">No orders yet</p>
          <Link to="/" className="btn">Start shopping</Link>
        </div>
      )}

      {orders.map(o => {
        const current = steps.findIndex(s => s[0] === o.status)
        const cancelled = o.status === 'Cancelled'
        return (
          <article key={o.id} className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition hover:shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 text-white bg-sun px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl">Order #{o.id}</h2>
                <p className="text-sm text-white">Placed on {date(o.orderDate)}</p>
              </div>
              <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${cancelled ? 'bg-ink text-white' : 'bg-ink text-white'}`}>
                {o.status}
              </span>
            </div>

            <div className="p-5 sm:p-7">
              {cancelled ? (
                <p className="flex items-center gap-2 rounded-xl bg-ink/5 p-4 font-semibold">
                  <FiXCircle className="size-5" /> This order has been cancelled.
                </p>
              ) : (
                <ol className="grid grid-cols-4">
                  {steps.map(([key, label, Icon], i) => (
                    <li key={key} aria-current={i === current ? 'step' : undefined} className="relative text-center">
                      {i > 0 && <span className={`absolute right-1/2 top-5 h-1 w-full ${i <= current ? 'bg-sun' : 'bg-ink/10'}`} />}
                      <span className={`relative z-[1] mx-auto grid size-11 place-items-center rounded-full ${i <= current ? 'bg-sun text-white' : 'bg-white text-ink/30 ring-2 ring-ink/10'} ${i === current ? 'ring-4 ring-sun/30' : ''}`}>
                        <Icon className="size-5" />
                      </span>
                      <span className={`mt-2 block text-[11px] sm:text-sm ${i <= current ? 'font-bold' : 'text-ink/40'}`}>{label}</span>
                    </li>
                  ))}
                </ol>
              )}

              <ul className="mt-7 divide-y divide-ink/10 border-y border-ink/10">
                {o.items.map(i => (
                  <li key={i.productId} className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <p className="font-bold">{i.productName}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink/60">
                        Qty: {i.quantity}
                        {i.size && <span className="rounded-md bg-sun/20 px-2 font-bold text-ink">Size: {i.size}</span>}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold">{money(i.unitPrice * i.quantity)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1 text-sm text-ink/60">
                  <p className="flex items-center gap-2"><FiMapPin /> {o.shippingAddress}</p>
                  {o.phone && <p className="flex items-center gap-2"><FiPhone /> {o.phone}</p>}
                </div>
                <div className="ml-auto text-right">
                  <p className="text-sm text-ink/60">Total amount</p>
                  <p className="text-2xl font-extrabold">{money(o.totalAmount)}</p>
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}