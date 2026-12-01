import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Moon } from 'lucide-react'
import logoMark from '../../../assets/logo/logo-mark.svg'
import users from '../../../data/manal/users.json'

function Login() {
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim().toLowerCase()
    const password = String(form.get('password'))
    const user = users.find((entry) => entry.email.toLowerCase() === email && entry.password === password)
    setMessage(user ? `Signed in as ${user.name} (preview only).` : 'Email or password does not match the sample accounts.')
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-gray-900">
      <header className="h-[60px] border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-full max-w-[1000px] items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <img src={logoMark} alt="" className="h-8 w-8" />
            <span className="text-sm font-bold tracking-[0.18em]">NEXORA</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>New to Nexora? <span className="font-semibold text-primary">Create account</span></span>
            <button type="button" aria-label="Toggle theme" className="grid h-9 w-9 place-items-center rounded-xl border border-gray-200 text-gray-700"><Moon size={16} /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-60px)] max-w-[1000px] items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_442px] lg:gap-16">
        <section className="hidden max-w-[450px] lg:block">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Your next favorite is waiting</p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.08] tracking-tight text-[#141d39]">A marketplace with a little more meaning.</h1>
          <p className="mt-5 text-sm leading-6 text-gray-500">Sign in to keep your orders, favorite independent shops, and thoughtful finds together.</p>
          <p className="mt-6 flex items-center gap-2 text-xs text-gray-600">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-primary"><Check size={12} /></span>
            Sample account: {users[0].email}
          </p>
        </section>

        <section className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_16px_40px_rgba(27,39,75,0.08)] sm:p-8">
          <h1 className="text-[22px] font-bold tracking-tight text-[#141d39]">Welcome back</h1>
          <p className="mt-1 text-xs text-gray-500">Sign in to continue to your Nexora account.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Email address
              <input name="email" type="email" required placeholder={users[0].email} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
            </label>
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Password
              <input name="password" type="password" required placeholder="Your password" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
            </label>
            <div className="flex items-center justify-between text-[10px]">
              <label className="flex items-center gap-2 text-gray-600"><input type="checkbox" className="accent-primary" /> Keep me signed in</label>
              <span className="font-semibold text-primary">Forgot password?</span>
            </div>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-white shadow-[0_4px_10px_rgba(37,99,235,0.25)] hover:bg-blue-700">
              Sign in <ArrowRight size={14} />
            </button>
            {message && <p role="status" className={`text-center text-xs ${message.startsWith('Signed in') ? 'text-emerald-700' : 'text-rose-600'}`}>{message}</p>}
            <p className="text-center text-[10px] text-gray-500">Front-end preview only. Use the sample account shown.</p>
          </form>
        </section>
      </main>
    </div>
  )
}

export default Login
