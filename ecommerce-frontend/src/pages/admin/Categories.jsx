import { useEffect, useState } from 'react'
import { FiEdit2, FiTrash2, FiPlus, FiCheck, FiTag, FiSearch } from 'react-icons/fi'
import api, { errorText } from '../../services/api'
import { Loader, ErrorBox } from '../../components/ui'

export default function Categories() {
  const [list, setList] = useState(null)
  const [edit, setEdit] = useState({ name: '' })
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = () => api.get('/Categories').then(r => setList(r.data)).catch(e => setError(errorText(e)))
  useEffect(() => { refresh() }, [])

  const run = async action => {
    setError(''); setBusy(true)
    try { await action(); setEdit({ name: '' }); await refresh() } catch (e) { setError(errorText(e)) }
    setBusy(false)
  }
  const save = e => {
    e.preventDefault()
    run(() => edit.id ? api.put(`/Categories/${edit.id}`, { name: edit.name }) : api.post('/Categories', { name: edit.name }))
  }

  if (!list) return error ? <ErrorBox text={error} /> : <Loader />
  const shown = list.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-ink p-6 text-white">
        <h1 className="text-3xl">Categories</h1>
        <p className="text-white/70">{list.length} categories</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <form onSubmit={save} className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
          <h2 className="text-xl">{edit.id ? 'Edit category' : 'New category'}</h2>
          <label className="block text-sm font-bold">
            <span className="mb-1 block">Name</span>
            <input className="input" placeholder="e.g. Clothing" maxLength="100" required
              value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} />
          </label>
          <ErrorBox text={error} />
          <button className="btn-sun w-full" disabled={busy}>
            {edit.id ? <><FiCheck /> Update category</> : <><FiPlus /> Add category</>}
          </button>
          {edit.id && <button type="button" className="w-full cursor-pointer font-bold" onClick={() => setEdit({ name: '' })}>Cancel</button>}
        </form>

        <section className="space-y-4">
          <label className="relative block">
            <FiSearch className="absolute left-3 top-3.5" />
            <input className="input pl-9" placeholder="Search categories" aria-label="Search categories"
              value={search} onChange={e => setSearch(e.target.value)} />
          </label>

          {!shown.length && <p className="rounded-3xl bg-white p-10 text-center">No categories found.</p>}

          <ul className="grid gap-3 sm:grid-cols-2">
            {shown.map(c => (
              <li key={c.id} className={`flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md ${edit.id === c.id ? 'ring-2 ring-sun' : 'ring-1 ring-ink/5'}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun/20"><FiTag /></span>
                <p className="mr-auto min-w-0 truncate font-bold">{c.name}</p>
                <button className="cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-sun" aria-label={`Edit ${c.name}`} onClick={() => setEdit(c)}><FiEdit2 /></button>
                <button className="cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-ink hover:text-white" aria-label={`Delete ${c.name}`}
                  onClick={() => window.confirm(`Delete ${c.name}?`) && run(() => api.delete(`/Categories/${c.id}`))}><FiTrash2 /></button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}