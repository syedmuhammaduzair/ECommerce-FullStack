import { useEffect, useState } from 'react'
import { FiTrash2, FiStar, FiMail, FiMessageSquare } from 'react-icons/fi'
import api, { errorText } from '../../services/api'
import { Loader, ErrorBox } from '../../components/ui'

const Stars = ({ value }) => (
  <span className="flex gap-1" role="img" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map(n => <FiStar key={n} className={n <= value ? 'fill-sun text-sun' : 'text-ink/20'} />)}
  </span>
)

export default function Feedbacks() {
  const [list, setList] = useState(null)
  const [filter, setFilter] = useState(0)
  const [error, setError] = useState('')
  const load = () => api.get('/Feedback').then(r => setList(r.data)).catch(e => setError(errorText(e)))
  useEffect(() => { load() }, [])

  const del = async id => {
    if (!window.confirm('Delete this feedback?')) return
    setError('')
    try { await api.delete(`/Feedback/${id}`); await load() } catch (e) { setError(errorText(e)) }
  }

  if (!list) return error ? <ErrorBox text={error} /> : <Loader />

  const average = list.length ? list.reduce((s, f) => s + f.rating, 0) / list.length : 0
  const shown = filter ? list.filter(f => f.rating === filter) : list

  return (
    <div className="space-y-5">
      <header className="rounded-3xl bg-ink p-6 text-white">
        <h1 className="text-3xl">Feedback</h1>
        <p className="text-white/70">What your customers are saying</p>
      </header>

      <section className="grid gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:grid-cols-[200px_1fr]">
        <div className="flex flex-col items-center justify-center gap-2">
          <p className="text-5xl font-extrabold">{average.toFixed(1)}</p>
          <Stars value={Math.round(average)} />
          <p className="text-sm text-ink/60">{list.length} reviews</p>
        </div>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(n => {
            const count = list.filter(f => f.rating === n).length
            return (
              <div key={n} className="flex items-center gap-3 text-sm font-bold">
                <span className="w-12">{n} star</span>
                <div className="h-2.5 flex-1 rounded-full bg-ink/10">
                  <div className="h-full rounded-full bg-sun" style={{ width: `${list.length ? (count / list.length) * 100 : 0}%` }} />
                </div>
                <span className="w-8 text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {[0, 5, 4, 3, 2, 1].map(n => (
          <button key={n} onClick={() => setFilter(n)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${filter === n ? 'bg-ink text-white' : 'bg-white ring-1 ring-ink/10 hover:bg-sun/20'}`}>
            {n ? `${n} star` : 'All'}
          </button>
        ))}
      </div>

      <ErrorBox text={error} />

      {!shown.length && (
        <div className="rounded-3xl bg-white p-12 text-center">
          <FiMessageSquare className="mx-auto mb-3 size-10 text-sun" />
          <p className="font-bold">No feedback found.</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map(f => (
          <article key={f.id} className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:shadow-md">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink font-bold text-white">{f.name.charAt(0).toUpperCase()}</span>
              <div className="mr-auto min-w-0">
                <p className="truncate font-bold">{f.name}</p>
                <Stars value={f.rating} />
              </div>
              <button className="cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-ink hover:text-white" aria-label={`Delete feedback from ${f.name}`} onClick={() => del(f.id)}><FiTrash2 /></button>
            </div>
            <p className="my-4 flex-1 break-words">{f.message}</p>
            <a className="flex items-center gap-2 break-all border-t border-ink/10 pt-3 text-sm text-ink/60" href={`mailto:${f.email}`}><FiMail className="shrink-0" /> {f.email}</a>
          </article>
        ))}
      </div>
    </div>
  )
}