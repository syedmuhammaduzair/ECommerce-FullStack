import { useState } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../services/api'
import { ErrorBox } from '../components/ui'

export default function Login() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/'
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await signIn(mode, Object.fromEntries(new FormData(e.target)))
      navigate(from, { replace: true })
    } catch (err) { setError(errorText(err)) }
    setBusy(false)
  }
  const register = mode === 'register'
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-3xl">{register ? 'Create account' : 'Login'}</h1>
      <ErrorBox text={error} />
      {register && <input className="input" name="fullName" placeholder="Full name" required />}
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" minLength={register ? 8 : undefined} required />
      {register && <p className="text-sm text-ink/60">Use 8+ characters with uppercase, lowercase, a number and a symbol.</p>}
      <button className="btn-sun w-full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Login'}</button>
      <button type="button" className="w-full underline cursor-pointer" onClick={() => { setMode(register ? 'login' : 'register'); setError('') }}>
        {register ? 'Already have an account? Login' : 'Create a new account'}
      </button>
    </form>
  )
}
