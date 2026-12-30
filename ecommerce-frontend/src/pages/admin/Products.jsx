import { useCallback, useEffect, useState } from 'react'
import { FiEdit2, FiTrash2, FiPlus, FiSearch, FiX } from 'react-icons/fi'
import api, { errorText, money } from '../../services/api'
import { Loader, ErrorBox, Picture, Pager } from '../../components/ui'

const Field = ({ label, wide, children }) => (
  <label className={`block text-sm font-bold ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="mb-1 block">{label}</span>{children}
  </label>
)

export default function Products() {
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(() => api.get('/Products', { params: { page, pageSize: 10, search } })
    .then(r => setData(r.data)).catch(e => setError(errorText(e))), [page, search])
  useEffect(() => { refresh() }, [refresh])
  useEffect(() => { api.get('/Categories').then(r => setCategories(r.data)).catch(e => setError(errorText(e))) }, [])

  const open = product => { setError(''); setEdit(product) }

  const save = async e => {
    e.preventDefault()
    const form = new FormData(e.target)
    const file = form.get('file')
    form.delete('file')
    setBusy(true); setError('')
    try {
      const body = Object.fromEntries(form)
      for (const k of ['price', 'stock', 'categoryId']) body[k] = Number(body[k])
      body.oldPrice = body.oldPrice ? Number(body.oldPrice) : null
      let id = edit.id
      if (id) await api.put(`/Products/${id}`, body)
      else {
        id = (await api.post('/Products', body)).data.id
        setEdit({ ...body, id }) // image fail ho to dobara product na bane
      }
      if (file.size) {
        const upload = new FormData()
        upload.append('file', file)
        await api.post(`/Products/${id}/image`, upload)
      }
      setEdit(null)
    } catch (err) { setError(errorText(err)) }
    setBusy(false)
    refresh()
  }

  const del = async p => {
    if (!window.confirm(`Delete ${p.name}?`)) return
    try { await api.delete(`/Products/${p.id}`); refresh() } catch (e) { setError(errorText(e)) }
  }

  if (!data) return error ? <ErrorBox text={error} /> : <Loader />

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink p-6 text-white">
        <div>
          <h1 className="text-3xl">Products</h1>
          <p className="text-white/70">{data.totalCount} products</p>
        </div>
        <button className="btn-sun" onClick={() => open({})}><FiPlus /> Add product</button>
      </header>

      <label className="relative block max-w-sm">
        <FiSearch className="absolute left-3 top-3.5" />
        <input className="input pl-9" placeholder="Search products" aria-label="Search products"
          value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
      </label>

      {!edit && <ErrorBox text={error} />}

      {!data.items.length && <p className="rounded-3xl bg-white p-10 text-center">No products found.</p>}

      <ul className="space-y-3">
        {data.items.map(p => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5 transition hover:shadow-md">
            <Picture path={p.imageUrl} alt="" className="size-20 shrink-0 rounded-xl" />
            <div className="min-w-40 flex-1">
              <p className="font-bold">{p.name}</p>
              <p className="text-sm text-ink/60">{p.categoryName}{p.size && ` • Sizes: ${p.size}`}</p>
            </div>
            <div className="w-32">
              <p className="font-extrabold">{money(p.price)}</p>
              {p.oldPrice && <del className="text-sm text-ink/50">{money(p.oldPrice)}</del>}
            </div>
            <span className={`w-28 rounded-full px-3 py-1 text-center text-xs font-bold ${p.stock === 0 ? 'bg-ink text-white' : p.stock < 5 ? 'bg-sun' : 'bg-sun/20'}`}>
              {p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}
            </span>
            <div className="ml-auto flex gap-2">
              <button className="cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-sun" aria-label={`Edit ${p.name}`} onClick={() => open(p)}><FiEdit2 /></button>
              <button className="cursor-pointer rounded-lg bg-ink/5 p-2.5 hover:bg-ink hover:text-white" aria-label={`Delete ${p.name}`} onClick={() => del(p)}><FiTrash2 /></button>
            </div>
          </li>
        ))}
      </ul>

      <Pager data={data} onPage={setPage} />

      {edit && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <form key={edit.id || 'new'} onSubmit={save} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl">{edit.id ? 'Edit product' : 'Add product'}</h2>
              <button type="button" aria-label="Close" className="cursor-pointer" onClick={() => setEdit(null)}><FiX size={24} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" wide><input className="input" name="name" defaultValue={edit.name} required /></Field>
              <Field label="Category">
                <select className="input" name="categoryId" defaultValue={edit.categoryId || ''} required>
                  <option value="" disabled>Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Stock"><input className="input" name="stock" type="number" min="0" defaultValue={edit.stock} required /></Field>
              <Field label="Price"><input className="input" name="price" type="number" min="0.01" step="0.01" defaultValue={edit.price} required /></Field>
              <Field label="Old price (optional)"><input className="input" name="oldPrice" type="number" min="0.01" step="0.01" defaultValue={edit.oldPrice || ''} /></Field>
              <Field label="Sizes (optional)" wide><input className="input" name="size" maxLength="50" placeholder="S, M, L, XL" defaultValue={edit.size || ''} /></Field>
              <Field label="Description" wide><textarea className="input" name="description" rows="3" defaultValue={edit.description || ''} /></Field>
              <Field label="Image" wide><input className="input" name="file" type="file" accept=".jpg,.jpeg,.png,.webp" /></Field>
            </div>
            <ErrorBox text={error} />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" className="cursor-pointer px-4 font-bold" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn-sun" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}