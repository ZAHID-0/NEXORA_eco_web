import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Moon, ShoppingBag, Store } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import logoMark from '../../../assets/logo/logo-mark.svg'

const roles = ['shopper', 'seller'] as const
const benefits = [
  'Keep track of every delivery',
  'Save products and independent stores',
  'Open your own store in minutes',
]

function SignUp() {
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState<(typeof roles)[number]>(
    searchParams.get('role') === 'seller' ? 'seller' : 'shopper',
  )
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    // TODO: Call the registration service when the backend is connected.
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-gray-900">
      <header className="h-[60px] border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-full max-w-[1000px] items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoMark} alt="" className="h-8 w-8" />
            <span className="text-sm font-bold tracking-[0.18em]">NEXORA</span>
          </Link>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Already a member? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link></span>
            <button type="button" aria-label="Toggle theme" className="grid h-9 w-9 place-items-center rounded-xl border border-gray-200 text-gray-700">
              <Moon size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-60px)] max-w-[1000px] items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_442px] lg:gap-16">
        <section className="hidden max-w-[450px] lg:block">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Find your next favorite</p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.08] tracking-tight text-[#141d39]">
            Good things start with a little curiosity.
          </h1>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Join a thoughtful community of shoppers and independent makers. Your account brings every order, store, and saved find together.
          </p>
          <ul className="mt-6 space-y-3 text-xs text-gray-700">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-primary"><Check size={12} /></span>
                {benefit}
              </li>
            ))}
          </ul>
        </section>

        <section className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_16px_40px_rgba(27,39,75,0.08)] sm:p-8">
          <h2 className="text-[22px] font-bold tracking-tight text-[#141d39]">Create your account</h2>
          <p className="mt-1 text-xs text-gray-500">Just the essentials. You can add more details any time.</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <fieldset>
              <legend className="mb-2 text-[11px] font-semibold">I want to</legend>
              <div className="grid grid-cols-2 gap-2">
                {roles.map((option) => {
                  const selected = role === option
                  const label = option === 'shopper' ? 'Shop' : 'Sell'
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRole(option)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${selected ? 'border-primary ring-1 ring-primary' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold">
                        {option === 'shopper' ? <ShoppingBag size={15} /> : <Store size={15} />}
                        {label}
                      </span>
                      <span className="mt-1 block text-[10px] text-gray-500">
                        {option === 'shopper' ? 'Browse and buy' : 'Open my store'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 text-[11px] font-semibold">
                First name
                <input name="firstName" required className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
              </label>
              <label className="space-y-1.5 text-[11px] font-semibold">
                Last name
                <input name="lastName" required className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
              </label>
            </div>
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Email address
              <input name="email" type="email" required placeholder="you@example.com" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
            </label>
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Create a password
              <input name="password" type="password" minLength={8} required placeholder="At least 8 characters" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary" />
              <span className="block text-[10px] font-normal text-gray-500">Use 8+ characters, one capital letter, and one number.</span>
            </label>
            <label className="flex items-center gap-2 pt-0.5 text-[10px]">
              <input type="checkbox" required className="accent-primary" />
              I agree to the <span className="font-semibold text-primary">Terms</span> and <span className="font-semibold text-primary">Privacy Policy</span>
            </label>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-white shadow-[0_4px_10px_rgba(37,99,235,0.25)] hover:bg-blue-700">
              Create account <ArrowRight size={14} />
            </button>
            {submitted && (
              <p role="status" className="text-center text-xs text-gray-600">
                Account creation is a visual preview. No account data is saved.{' '}
                <Link to={role === 'seller' ? '/seller' : '/shop'} className="font-semibold text-primary hover:underline">
                  {role === 'seller' ? 'Explore the seller hub' : 'Continue shopping'}
                </Link>
              </p>
            )}
            <p className="text-center text-[10px] text-gray-500">Account creation will be available when the backend is connected.</p>
          </form>
        </section>
      </main>
    </div>
  )
}

export default SignUp
