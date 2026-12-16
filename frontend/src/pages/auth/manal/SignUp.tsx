// Import useState and FormEvent from React
import { useState, type FormEvent } from 'react';
// Import icons for UI feedback and buttons
import { ArrowRight, Check, ShoppingBag, Store } from 'lucide-react';
// Import routing helpers to read query params and navigate
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
// Import the Nexora logo image
import logoMark from '../../../assets/logo/logo-mark.svg';
// Import the light/dark theme toggle button
import ThemeToggle from '../../../components/common/ThemeToggle';
// Import useAuth to call register()
import { useAuth } from '../../../contexts/manal/useAuth';
// Import the UserRole type ('shopper' | 'seller')
import type { UserRole } from '../../../types/manal';

// List of bullet-point benefits shown on the left side
const benefits = [
  'Keep track of every delivery',
  'Save products and independent stores',
  'Open your own store in minutes',
];

// Sign Up page component (/signup)
function SignUp() {
  // Read URL query parameters (for example ?role=seller)
  const [searchParams] = useSearchParams();
  // Hook used to redirect after creating an account
  const navigate = useNavigate();
  // Get the register() function from AuthContext
  const { register } = useAuth();

  // Pre-select seller if ?role=seller is in the URL, otherwise default to shopper
  const startingRole: UserRole = searchParams.get('role') === 'seller' ? 'seller' : 'shopper';

  // Form input states
  const [role, setRole] = useState<UserRole>(startingRole);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Runs when the user submits the registration form
  function handleSubmit(event: FormEvent) {
    // Stop the browser from reloading the page
    event.preventDefault();

    // Combine first and last name and register the new user
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const result = register(fullName, email, role);

    // Show error if email is already taken
    if (!result.ok) {
      setError(result.error ?? 'Could not create account.');
      return;
    }

    // Redirect to seller hub or shopper account based on chosen role
    if (role === 'seller') {
      navigate('/seller');
    } else {
      navigate('/account');
    }
  }

  return (
    // Full-screen wrapper
    <div className="min-h-screen bg-background text-heading">
      {/* Top header with logo and link to Sign In */}
      <header className="h-[60px] border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-full max-w-[1000px] items-center justify-between px-5">
          {/* Logo link to home page */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logoMark} alt="" className="h-8 w-8" />
            <span className="text-sm font-bold tracking-[0.18em]">NEXORA</span>
          </Link>
          {/* Sign in link and theme toggle */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>
              Already a member?{' '}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main two-column grid */}
      <main className="mx-auto grid min-h-[calc(100vh-60px)] max-w-[1000px] items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_442px] lg:gap-16">
        {/* Left-side benefits list (hidden on mobile) */}
        <section className="hidden max-w-[450px] lg:block">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            Find your next favorite
          </p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.08] tracking-tight text-heading">
            Good things start with a little curiosity.
          </h1>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Join a thoughtful community of shoppers and independent makers. Your account brings
            every order, store, and saved find together.
          </p>
          {/* Render each benefit row */}
          <ul className="mt-6 space-y-3 text-xs text-gray-700">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-primary">
                  <Check size={12} />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </section>

        {/* Right-side sign up form card */}
        <section className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-md sm:p-8">
          <h2 className="text-[22px] font-bold tracking-tight text-heading">Create your account</h2>
          <p className="mt-1 text-xs text-gray-500">
            Just the essentials. You can add more details any time.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Show registration error if any */}
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            {/* Role selector buttons (Shopper vs Seller) */}
            <div>
              <p className="mb-2 text-[11px] font-semibold">I want to</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('shopper')}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left ${
                    role === 'shopper'
                      ? 'border-primary bg-blue-50/40 ring-1 ring-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-gray-900">
                    <ShoppingBag size={15} /> Shop
                  </span>
                  <span className="mt-1 block text-[10px] text-gray-500">Browse and buy</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left ${
                    role === 'seller'
                      ? 'border-primary bg-blue-50/40 ring-1 ring-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-gray-900">
                    <Store size={15} /> Sell
                  </span>
                  <span className="mt-1 block text-[10px] text-gray-500">Open my store</span>
                </button>
              </div>
            </div>

            {/* First and last name inputs */}
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 text-[11px] font-semibold">
                First name
                <input
                  name="firstName"
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
                />
              </label>
              <label className="space-y-1.5 text-[11px] font-semibold">
                Last name
                <input
                  name="lastName"
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
                />
              </label>
            </div>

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
                  setError('');
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
              />
            </label>

            {/* Password input (minimum 8 characters) */}
            <label className="block space-y-1.5 text-[11px] font-semibold">
              Create a password
              <input
                name="password"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
              />
            </label>

            {/* Terms and privacy checkbox */}
            <label className="flex items-center gap-2 pt-0.5 text-[10px]">
              <input type="checkbox" required className="accent-primary" />
              I agree to the <span className="font-semibold text-primary">Terms</span> and{' '}
              <span className="font-semibold text-primary">Privacy Policy</span>
            </label>

            {/* Submit button */}
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Create account <ArrowRight size={14} />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default SignUp;
