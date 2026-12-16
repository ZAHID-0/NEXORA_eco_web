// Import useState for form inputs and FormEvent type for form submission
import { useState, type FormEvent } from 'react';
// Import arrow icon for the submit button
import { ArrowRight } from 'lucide-react';
// Import Link for navigation and useNavigate to redirect after login
import { Link, useNavigate } from 'react-router-dom';
// Import the Nexora logo image
import logoMark from '../../../assets/logo/logo-mark.svg';
// Import the dark/light theme toggle button
import ThemeToggle from '../../../components/common/ThemeToggle';
// Import useAuth to read available users and call login()
import { useAuth } from '../../../contexts/manal/useAuth';

// Login page component (/login)
function Login() {
  // Get the list of users and the login() function from AuthContext
  const { users, login } = useAuth();
  // Hook used to redirect the user to another route after signing in
  const navigate = useNavigate();

  // State for the email input (pre-filled with the first user's email)
  const [email, setEmail] = useState(users[0]?.email ?? '');
  // State for the password input
  const [password, setPassword] = useState('');
  // State for showing an error message if login fails
  const [error, setError] = useState('');

  // Runs when the user submits the login form
  function handleSubmit(event: FormEvent) {
    // Prevent the browser from reloading the page
    event.preventDefault();

    // Try to sign in using the entered email
    const result = login(email);
    // If no account matches, display the error message and stop
    if (!result.ok || !result.user) {
      setError(result.error ?? 'Could not sign in.');
      return;
    }

    // Redirect sellers to the seller dashboard and shoppers to their account page
    if (result.user.role === 'seller') {
      navigate('/seller');
    } else {
      navigate('/account');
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

          {/* Buttons to quickly fill the email field with any existing user */}
          <div className="mt-6 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Quick sign-in
            </p>
            <div className="flex flex-wrap gap-2">
              {users.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    // Fill the email input with the clicked user's email and clear errors
                    setEmail(entry.email);
                    setError('');
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                    email === entry.email
                      ? 'border-primary bg-blue-50 text-primary'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {entry.name} ({entry.role})
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right login card */}
        <section className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-md sm:p-8">
          <h1 className="text-[22px] font-bold tracking-tight text-heading">Welcome back</h1>
          <p className="mt-1 text-xs text-gray-500">Sign in to continue to your Nexora account.</p>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Show validation/login error if one occurred */}
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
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
                  setError('');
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
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-primary"
              />
            </label>

            {/* Submit button */}
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Sign in <ArrowRight size={14} />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Login;
