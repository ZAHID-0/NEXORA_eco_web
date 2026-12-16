import React from 'react';
import { Check } from 'lucide-react';
import AuthLayout from '../../../layouts/manal/AuthLayout';
import SignUpForm from '../../../components/manal/auth/SignUpForm';

export const SignUp: React.FC = () => {
  return (
    <AuthLayout>
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column - Hero Branding */}
        <div className="max-w-md">
          <span className="text-xs font-bold text-primary tracking-wider uppercase mb-2 inline-block">
            Find your next favorite
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-[1.15] mb-4">
            Good things start with a little curiosity.
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            Join a thoughtful community of shoppers and independent makers. Your account brings every order, store, and saved find together.
          </p>

          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 text-primary flex items-center justify-center shrink-0">
                <Check size={13} className="stroke-[3]" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">
                Keep track of every delivery
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 text-primary flex items-center justify-center shrink-0">
                <Check size={13} className="stroke-[3]" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">
                Save products and independent stores
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 text-primary flex items-center justify-center shrink-0">
                <Check size={13} className="stroke-[3]" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-gray-800">
                Open your own store in minutes
              </span>
            </div>
          </div>
        </div>

        {/* Right Column - Card with SignUpForm */}
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Create your account
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Just the essentials. You can add more details any time.
            </p>

            <SignUpForm />
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SignUp;
