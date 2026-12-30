import { useEffect, useState } from 'react'
import { FiSearch, FiPhone, FiMapPin, FiRefreshCw, FiPackage } from 'react-icons/fi'
import api, { errorText, money } from '../../services/api'
import { Loader, ErrorBox } from '../../components/ui'

// Order wahi rakhein jo backend ke OrderStatus enum ka hai (API number leti hai)
const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
// Backend UTC time bhejta hai
const date = d => new Date(d.endsWith('Z') ? d : d + 'Z')
  .toLocaleString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function AdminOrders() {
  const [orders, setOrders] = useState(null)
  const [tab, setTab] = useState('All')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const refresh = () => api.get('/Orders').then(r => setOrders(r.data)).catch(e => setError(errorText(e)))
  useEffect(() => { refresh() }, [])

  const change = async (id, status) => {
    if (status === 'Cancelled' && !window.confirm(`Cancel order #${id}?`)) return
    setError('')
    try { await api.put(`/Orders/${id}/status`, { status: statuses.indexOf(status) }) } catch (e) { setError(errorText(e)) }
    refresh()
  }

  if (!orders) return error ? <ErrorBox text={error} /> : <Loader />

  const term = search.trim().toLowerCase()
  const shown = orders.filter(o => (tab === 'All' || o.status === tab)
    && `#${o.id} ${o.customerName} ${o.phone}`.toLowerCase().includes(term))

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink p-6 text-white">
        <div>
          <h1 className="text-3xl">Orders</h1>
          <p className="text-white/70">{orders.length} total orders</p>
        </div>
        <button className="btn-sun" onClick={() => { setError(''); refresh() }}><FiRefreshCw /> Refresh</button>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['All', ...statuses].map(s => (
          <button key={s} onClick={() => setTab(s)}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${tab === s ? 'bg-ink text-white' : 'bg-white ring-1 ring-ink/10 hover:bg-sun/20'}`}>
            {s} <span className="opacity-60">{s === 'All' ? orders.length : orders.filter(o => o.status === s).length}</span>
          </button>
        ))}
      </div>

      <label className="relative block max-w-sm">
        <FiSearch className="absolute left-3 top-3.5" />
        <input className="input pl-9" placeholder="Search order no, name or phone" aria-label="Search orders"
          value={search} onChange={e => setSearch(e.target.value)} />
      </label>

      <ErrorBox text={error} />

      {!shown.length && (
        <div className="rounded-3xl bg-white p-12 text-center">
          <FiPackage className="mx-auto mb-3 size-10 text-sun" />
          <p className="font-bold">No orders found.</p>
        </div>
      )}

      {shown.map(o => (
        <article key={o.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition hover:shadow-md">
          <div className="flex flex-wrap items-center gap-3 border-b border-ink/10 bg-ink/5 px-5 py-4">
            <div className="mr-auto">
              <h2 className="text-lg">Order #{o.id}</h2>
              <p className="text-sm text-ink/60">{date(o.orderDate)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.status === 'Cancelled' ? 'bg-ink text-white' : o.status === 'Delivered' ? 'bg-sun/30' : 'bg-sun'}`}>{o.status}</span>
            <select className="input w-40!" value={o.status} aria-label={`Change status of order ${o.id}`}
              disabled={['Delivered', 'Cancelled'].includes(o.status)} onChange={e => change(o.id, e.target.value)}>
              {statuses.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-[260px_1fr]">
            <div className="space-y-2 text-sm">
              <p className="text-base font-bold">{o.customerName}</p>
              {o.phone && <a className="flex items-center gap-2 underline" href={`tel:${o.phone}`}><FiPhone /> {o.phone}</a>}
              <p className="flex items-start gap-2 break-words text-ink/60"><FiMapPin className="mt-1 shrink-0" /> {o.shippingAddress}</p>
            </div>
            <div>
              <ul className="divide-y divide-ink/10">
                {o.items.map(i => (
                  <li key={i.productId} className="flex items-center justify-between gap-3 py-2">
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <strong>{i.productName}</strong>
                      <span className="text-ink/60">× {i.quantity}</span>
                      {i.size && <span className="rounded-md bg-sun/20 px-2 text-sm font-bold">Size: {i.size}</span>}
                    </span>
                    <span className="shrink-0">{money(i.unitPrice * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between border-t-2 border-ink pt-3 text-lg font-extrabold">
                <span>Total</span><span>{money(o.totalAmount)}</span>
              </p>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}