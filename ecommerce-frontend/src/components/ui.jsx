import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { FiLoader, FiImage } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { imageUrl, money } from '../services/api'


export const Price = ({ p, className = 'text-lg' }) => (
  <p className={`flex flex-wrap items-baseline gap-2 ${className}`}>
    {p.oldPrice && <del className="text-[0.75em] font-normal text-ink/50">{money(p.oldPrice)}</del>}
    <strong className="font-extrabold">{money(p.price)}</strong>
  </p>
)

export const Loader = () => (
  <div className="flex justify-center py-24" role="status" aria-label="Loading">
    <FiLoader className="size-10 animate-spin text-sun" />
  </div>
)

export const ErrorBox = ({ text }) => text
  ? <p role="alert" className="my-3 rounded-lg border-l-4 border-sun bg-sun/10 p-3">{text}</p> : null

export const Picture = ({ path, alt, className = '' }) => path
  ? <img src={imageUrl(path)} alt={alt} loading="lazy" className={`object-cover ${className}`} />
  : <div className={`grid place-items-center bg-ink/5 ${className}`}><FiImage className="size-8 text-ink/30" /></div>

export const Pager = ({ data, onPage }) => {
  const pages = Math.ceil(data.totalCount / data.pageSize)
  if (pages < 2) return null
  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button className="btn" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>Previous</button>
      <span>{data.page} / {pages}</span>
      <button className="btn" disabled={data.page >= pages} onClick={() => onPage(data.page + 1)}>Next</button>
    </div>
  )
}

export function Protected({ admin }) {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
