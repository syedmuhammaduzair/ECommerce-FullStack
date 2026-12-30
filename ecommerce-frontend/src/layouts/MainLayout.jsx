import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { FiShoppingBag, FiLogOut, FiUser, FiGrid, FiPackage, FiTruck, FiMail, FiPhone, FiMapPin, FiMenu, FiX } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Loader } from '../components/ui'

const nav = ({ isActive }) => `flex items-center gap-1.5 font-semibold hover:text-sun ${isActive ? 'text-sun' : ''}`

export default function MainLayout() {
  const { user, isAdmin, logout } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-screen flex-col">
      <p className="flex items-center justify-center gap-2 bg-ink py-2 text-sm text-white"><FiTruck className="text-sun" /> Cash on delivery available</p>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <Link to="/" className="mr-auto flex items-center gap-2 text-2xl font-extrabold">
            <span className="rounded-lg bg-sun p-2"><FiShoppingBag size={18} /></span> MY STORE
          </Link>
          <button className="md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
          <div onClick={() => setOpen(false)} className={`${open ? 'flex' : 'hidden'} w-full flex-col items-start gap-4 md:flex md:w-auto md:flex-row md:items-center md:gap-6`}>
          <NavLink to="/" end className={nav}>Home</NavLink>
          {user && <NavLink to="/orders" className={nav}><FiPackage /> My orders</NavLink>}
          {isAdmin && <NavLink to="/admin" className={nav}><FiGrid /> Admin</NavLink>}
          <NavLink to="/cart" className={nav}><FiShoppingBag /> Cart
            {count > 0 && <span className="rounded-full bg-sun px-2 text-xs text-ink">{count}</span>}
          </NavLink>
          <NavLink to="/feedback" className={nav}>Feedback</NavLink>
          {user
            ? <button onClick={logout} className="flex cursor-pointer items-center gap-1.5 font-semibold"><FiLogOut /> Logout</button>
            : <Link to="/login" className="btn"><FiUser /> Login</Link>}
          </div>
        </nav>
      </header>
      
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6"><Suspense fallback={<Loader />}><Outlet /></Suspense></main>
      <footer className="mt-16 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-3">
          <div><h3 className="text-2xl">MY STORE</h3><p className="mt-3 text-white/70">Quality products, delivered straight to your doorstep.</p></div>
          <div className="flex flex-col items-start gap-2 text-white/70">
            <h3 className="mb-1 text-white">Quick links</h3>
            <Link to="/" className="hover:text-sun">Products</Link>
            <Link to="/cart" className="hover:text-sun">Cart</Link>
            <Link to="/feedback" className="hover:text-sun">Feedback</Link>
            <Link to="/orders" className="hover:text-sun">Track your order</Link>
          </div>
          <address className="space-y-2 not-italic text-white/70">
            <h3 className="mb-3 text-white">Contact us</h3>
            <p className="flex items-center gap-2"><FiMail className="text-sun" /> supportmystore@gmail.com</p>
            <p className="flex items-center gap-2"><FiPhone className="text-sun" /> 03218980328</p>
            <p className="flex items-center gap-2"><FiMapPin className="text-sun" /> Pakistan Karachi</p>
          </address>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-sm text-white/60">© {new Date().getFullYear()} MY STORE. All rights reserved.</p>
      </footer>
    </div>
  )
}
