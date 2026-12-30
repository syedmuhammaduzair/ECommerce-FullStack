import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiDollarSign, FiShoppingCart, FiClock, FiBox, FiArrowRight, FiPlus, FiAlertTriangle } from 'react-icons/fi'
import api, { errorText, money } from '../../services/api'
import { Loader, ErrorBox } from '../../components/ui'

const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const panel = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6'
// Backend UTC time bhejta hai
const day = d => new Date(d.endsWith('Z') ? d : d + 'Z').toDateString()

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/Orders'), api.get('/Products', { params: { pageSize: 50 } })])
      .then(([o, p]) => setData({ orders: o.data, products: p.data }))
      .catch(e => setError(errorText(e)))
  }, [])

  if (error) return <ErrorBox text={error} />
  if (!data) return <Loader />

  const { orders, products } = data
  const valid = orders.filter(o => o.status !== 'Cancelled')
  const sum = list => list.reduce((s, o) => s + o.totalAmount, 0)
  const low = products.items.filter(p => p.stock < 5)

  const week = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return { label: d.toLocaleDateString('en-US', { weekday: 'short' }), total: sum(valid.filter(o => day(o.orderDate) === d.toDateString())) }
  })
  const max = Math.max(...week.map(w => w.total), 1)

  const stats = [
    ['Order value', money(sum(valid)), FiDollarSign, 'bg-ink text-white', 'bg-sun text-ink'],
    ['Total orders', orders.length, FiShoppingCart, 'bg-white', 'bg-ink text-white'],
    ['Pending orders', orders.filter(o => o.status === 'Pending').length, FiClock, 'bg-sun', 'bg-white text-ink'],
    ['Products', products.totalCount, FiBox, 'bg-white', 'bg-sun/20 text-ink'],
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
          <p className="text-ink/60">Here is how your store is doing.</p>
        </div>
        <Link to="/admin/products" className="btn-sun"><FiPlus /> Manage products</Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, Icon, card, icon]) => (
          <div key={label} className={`rounded-3xl p-6 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-lg ${card}`}>
            <span className={`grid size-12 place-items-center rounded-2xl ${icon}`}><Icon className="size-6" /></span>
            <p className="mt-5 text-sm font-semibold opacity-70">{label}</p>
            <p className="mt-1 break-words text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${panel} lg:col-span-2`}>
          <h2 className="text-xl">Sales, last 7 days</h2>
          <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
            {week.map((w, i) => (
              <div key={i} title={money(w.total)} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className={`w-full rounded-t-xl ${i === 6 ? 'bg-sun' : 'bg-ink'}`} style={{ height: `${Math.max((w.total / max) * 85, 2)}%` }} />
                <span className="text-xs text-ink/60">{w.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-xl">Order status</h2>
          <div className="mt-5 space-y-4">
            {statuses.map(s => {
              const count = orders.filter(o => o.status === s).length
              return (
                <div key={s}>
                  <p className="mb-1 flex justify-between text-sm font-semibold"><span>{s}</span><span>{count}</span></p>
                  <div className="h-2.5 rounded-full bg-ink/10">
                    <div className="h-full rounded-full bg-sun" style={{ width: `${orders.length ? (count / orders.length) * 100 : 0}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className={`${panel} lg:col-span-2`}>
          <div className="mb-4 flex justify-between">
            <h2 className="text-xl">Recent orders</h2>
            <Link to="/admin/orders" className="flex items-center gap-1 text-sm font-bold">View all <FiArrowRight /></Link>
          </div>
          {!orders.length && <p>No orders yet.</p>}
          {orders.slice(0, 6).map(o => (
            <div key={o.id} className="flex items-center gap-3 border-t border-ink/10 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-bold text-white">{o.customerName.charAt(0).toUpperCase()}</span>
              <div className="mr-auto min-w-0">
                <p className="truncate font-bold">{o.customerName}</p>
                <p className="text-sm text-ink/50">Order #{o.id}</p>
              </div>
              <span className="hidden rounded-full bg-sun/20 px-3 py-1 text-xs font-bold sm:inline">{o.status}</span>
              <strong className="whitespace-nowrap">{money(o.totalAmount)}</strong>
            </div>
          ))}
        </section>

        <section className={panel}>
          <h2 className="mb-4 flex items-center gap-2 text-xl"><FiAlertTriangle className="text-sun" /> Low stock</h2>
          {!low.length && <p className="text-ink/60">Stock levels are fine for the latest 50 products.</p>}
          {low.map(p => (
            <div key={p.id} className="flex justify-between gap-3 border-t border-ink/10 py-3">
              <span className="min-w-0 truncate">{p.name}</span>
              <span className="shrink-0 rounded-lg bg-ink px-2 text-sm font-bold text-white">{p.stock} left</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}