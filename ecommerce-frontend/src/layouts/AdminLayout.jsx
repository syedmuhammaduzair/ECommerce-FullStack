import { Suspense } from 'react'
import { NavLink, Link, Outlet } from 'react-router-dom'
import { FiGrid, FiBox, FiTag, FiShoppingCart, FiArrowLeft, FiMessageSquare } from 'react-icons/fi'
import { Loader } from '../components/ui'

const links = [['/admin', 'Dashboard', FiGrid], ['/admin/products', 'Products', FiBox],
  ['/admin/categories', 'Categories', FiTag], ['/admin/orders', 'Orders', FiShoppingCart],
  ['/admin/feedback', 'Feedback', FiMessageSquare]]

export default function AdminLayout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="flex gap-1 overflow-x-auto bg-ink p-3 text-white md:w-60 md:shrink-0 md:flex-col md:p-5">
        <p className="mb-6 hidden font-display text-2xl font-extrabold md:block">Admin<span className="text-sun">.</span></p>
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-2.5 ${isActive ? 'bg-sun text-ink font-semibold' : 'hover:bg-white/10'}`}>
            <Icon /> {label}
          </NavLink>
        ))}
        <Link to="/" className="flex items-center gap-3 whitespace-nowrap px-4 py-2.5 md:mt-auto"><FiArrowLeft /> Back to store</Link>
      </aside>
      <main className="min-w-0 flex-1 bg-ink/5 p-4 md:p-8"><Suspense fallback={<Loader />}><Outlet /></Suspense></main>
    </div>
  )
}
