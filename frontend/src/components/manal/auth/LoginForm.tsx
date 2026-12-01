import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../contexts/manal/AuthContext';

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success('Signed in successfully!');
      if (email.includes('seller')) {
        navigate('/seller');
      } else {
        navigate('/');
      }
    } else {
      setError(result.error || 'Invalid email or password.');
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setIsSubmitting(true);
    const result = await login(demoEmail, demoPass);
    setIsSubmitting(false);
    if (result.success) {
      toast.success(`Logged in as ${demoEmail.includes('seller') ? 'Seller' : 'Shopper'}!`);
      if (demoEmail.includes('seller')) {
        navigate('/seller');
      } else {
        navigate('/');
      }
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Demo helper quick fills */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs">
        <p className="text-[11px] font-semibold text-gray-500 mb-2">
          Demo accounts (one-click login):
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleQuickDemo('shopper@nexora.test', '123456')}
            className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-primary/40 text-gray-800 hover:text-primary text-[11px] font-semibold px-2.5 py-1 rounded-lg transition"
          >
            Shopper Demo
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('seller@nexora.test', '123456')}
            className="bg-white hover:bg-emerald-50 border border-gray-200 hover:border-emerald-500/40 text-gray-800 hover:text-emerald-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition"
          >
            Seller Demo
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('avery.morgan@email.com', 'Password123')}
            className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-primary/40 text-gray-800 hover:text-primary text-[11px] font-semibold px-2.5 py-1 rounded-lg transition"
          >
            Avery Morgan
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Email */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-700">Email address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 transition outline-none"
        />
      </div>

      {/* Password */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-700">Password</label>
          <button
            type="button"
            onClick={() => toast('Password reset link sent to demo email.')}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className="w-full bg-white text-xs sm:text-sm text-gray-900 pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 transition outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Keep me signed in */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="checkbox"
          id="keepSignedIn"
          checked={keepSignedIn}
          onChange={(e) => setKeepSignedIn(e.target.checked)}
          className="rounded border-gray-300 text-primary focus:ring-primary"
        />
        <label htmlFor="keepSignedIn" className="text-xs text-gray-600 cursor-pointer">
          Keep me signed in
        </label>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] cursor-pointer disabled:opacity-60"
      >
        <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
        <ArrowRight size={16} />
      </button>

      <p className="text-xs text-gray-500 text-center pt-2">
        Don't have an account?{' '}
        <Link to="/signup" className="text-primary font-semibold hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;
