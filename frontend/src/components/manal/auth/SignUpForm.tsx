import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import RoleChoice from './RoleChoice';

export const SignUpForm: React.FC = () => {
  const [role, setRole] = useState<'shopper' | 'seller'>('shopper');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Account creation is a visual preview. No account data was saved.');
    // TODO: Call the registration service when the backend is connected.
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && (
        <div role="status" className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium">
          {message}
        </div>
      )}

      {/* Role selector */}
      <RoleChoice selectedRole={role} onChange={setRole} />

      {/* Name fields */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-700">First name</label>
          <input
            type="text"
            required
            minLength={8}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Avery"
            className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 transition outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-700">Last name</label>
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Morgan"
            className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/10 transition outline-none"
          />
        </div>
      </div>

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
        <label className="text-xs font-semibold text-gray-700">Create a password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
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
        <p className="text-[11px] text-gray-400">
          Use 8+ characters, one capital letter, and one number.
        </p>
      </div>

      {/* Terms checkbox */}
      <div className="flex items-start gap-2 pt-1">
        <input
          type="checkbox"
          id="terms"
          required
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="mt-0.5 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <label htmlFor="terms" className="text-xs text-gray-600 cursor-pointer">
          I agree to the{' '}
          <a href="#terms" className="text-primary font-semibold hover:underline">
            Terms
          </a>{' '}
          and{' '}
          <a href="#privacy" className="text-primary font-semibold hover:underline">
            Privacy Policy
          </a>
        </label>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        className="w-full bg-primary hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] cursor-pointer disabled:opacity-60"
      >
        <span>Create account</span>
        <ArrowRight size={16} />
      </button>

      <p className="text-[11px] text-gray-400 text-center pt-1">
        Your details stay yours. We never sell personal information.
      </p>
    </form>
  );
};

export default SignUpForm;
