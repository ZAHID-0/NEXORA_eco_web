// Import useState for form inputs and FormEvent type for form submission
import { useState, type FormEvent } from 'react';
// Import arrow icon for the submit button
import { ArrowRight } from 'lucide-react';
// Import Link for navigation
import { Link, useNavigate } from 'react-router-dom';
// Import the Nexora logo image
import logoMark from '../../../assets/logo/logo-mark.svg';
// Import the dark/light theme toggle button
import ThemeToggle from '../../../components/common/ThemeToggle';
import { login } from '../../../services/manal/authService';

// Login page UI component (/login) — authentication will be handled by the backend
function Login() {
  const navigate = useNavigate();
  // UI state for the email and password inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email, password);
      navigate(data.user.role === 'seller' ? '/seller' : '/');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    // Full-screen container with theme background and heading text color
    <div className="min-h-screen bg-background text-heading">
      {/* Top header with logo and link to create a new account */}
      <header className="h-[60px] border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-full max-w-[1000px] items-center justify-between px-5">
          {/* Clickable logo returning to the home page */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logoMark} alt="" className="h-8 w-8" />
            <span className="text-sm font-bold tracking-[0.18em]">NEXORA</span>
          </Link>
          {/* Link to Sign Up page + theme toggle */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>
              New to Nexora?{' '}
              <Link to="/signup" className="font-semibold text-primary hover:underline">
                Create account
              </Link>
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main two-column grid: welcome text on left, login card on right */}
      <main className="mx-auto grid min-h-[calc(100vh-60px)] max-w-[1000px] items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_442px] lg:gap-16">
        {/* Left welcome section (shown on desktop screens) */}
        <section className="hidden max-w-[450px] lg:block">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            Your next favorite is waiting
          </p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.08] tracking-tight text-heading">
            A marketplace with a little more meaning.
          </h1>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Sign in to keep your orders, favorite independent shops, and thoughtful finds together.
          </p>
        </section>

        {/* Right login card */}
        <section className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-md sm:p-8">
          <h1 className="text-[22px] font-bold tracking-tight text-heading">Welcome back</h1>
          <p className="mt-1 text-xs text-gray-500">Sign in to continue to your Nexora account.</p>

          {/* Login form (UI only) */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            {/* Email input */}
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Email address
              <input
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
              />
            </label>

            {/* Password input */}
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Password
              <input
                name="password"
                type="password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                placeholder="Your password"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
              />
            </label>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {submitting ? 'Signing in...' : 'Sign in'} <ArrowRight size={14} />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Login;
