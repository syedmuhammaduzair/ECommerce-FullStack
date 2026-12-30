import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiStar, FiSend, FiCheckCircle, FiMessageCircle, FiThumbsUp, FiShield } from 'react-icons/fi'
import api, { errorText } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { ErrorBox } from '../components/ui'

const labels = ['Very poor', 'Poor', 'Average', 'Good', 'Excellent']
const points = [[FiMessageCircle, 'Share your shopping experience'], [FiThumbsUp, 'Help us improve our service'], [FiShield, 'Your email is never shown publicly']]

export default function Feedback() {
  const { user } = useAuth()
  const [rating, setRating] = useState(5)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const submit = async e => {
    e.preventDefault()
    setStatus('busy'); setError('')
    try {
      await api.post('/Feedback', { ...Object.fromEntries(new FormData(e.target)), rating })
      setMessage(''); setRating(5); setStatus('done')
    } catch (err) { setError(errorText(err)); setStatus('') }
  }

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-ink/5 md:grid-cols-[2fr_3fr]">
      <aside className="bg-ink p-8 text-white md:p-10">
        <h1 className="text-3xl sm:text-4xl">We value your <span className="text-sun">feedback</span></h1>
        <p className="mt-4 text-white/70">Tell us what you liked and what we can do better.</p>
        <ul className="mt-8 space-y-4">
          {points.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-sun"><Icon /></span>{text}
            </li>
          ))}
        </ul>
      </aside>

      {status === 'done' ? (
        <div role="status" className="flex flex-col items-center justify-center p-10 text-center">
          <FiCheckCircle className="size-16 text-sun" />
          <h2 className="mt-4 text-3xl">Thank you!</h2>
          <p className="mt-2 text-ink/60">We have received your feedback.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn">Back to home</Link>
            <button className="btn-sun" onClick={() => setStatus('')}>Send another</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5 p-6 sm:p-10">
          <fieldset className="rounded-2xl bg-ink/5 p-5 text-center">
            <legend className="sr-only">Rating</legend>
            <p className="font-bold">How was your experience?</p>
            <div className="mt-3 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button type="button" key={n} aria-label={`${n} star`} aria-pressed={n === rating} onClick={() => setRating(n)}
                  className="cursor-pointer transition hover:scale-125">
                  <FiStar className={`size-9 ${n <= rating ? 'fill-sun text-sun' : 'text-ink/30'}`} />
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm font-bold text-ink/60">{labels[rating - 1]}</p>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">Name
              <input className="input mt-1 font-normal" name="name" defaultValue={user?.fullName} maxLength="100" required />
            </label>
            <label className="text-sm font-bold">Email
              <input className="input mt-1 font-normal" name="email" type="email" defaultValue={user?.email} required />
            </label>
          </div>

          <label className="block text-sm font-bold">Message
            <textarea className="input mt-1 font-normal" name="message" rows="5" maxLength="1000" required
              placeholder="Write your message" value={message} onChange={e => setMessage(e.target.value)} />
          </label>
          <p className="-mt-3 text-right text-xs text-ink/50">{message.length}/1000</p>

          <ErrorBox text={error} />
          <button className="btn-sun w-full py-3!" disabled={status === 'busy'}>
            <FiSend /> {status === 'busy' ? 'Sending…' : 'Send feedback'}
          </button>
          <p className="text-center text-xs text-ink/50">Your name, rating and message may appear on our home page.</p>
        </form>
      )}
    </div>
  )
}