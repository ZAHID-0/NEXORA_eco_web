import React from 'react';
import AuthLayout from '../../../layouts/manal/AuthLayout';
import LoginForm from '../../../components/manal/auth/LoginForm';

export const Login: React.FC = () => {
  return (
    <AuthLayout>
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column - Hero Branding */}
        <div className="max-w-md">
          <span className="text-xs font-bold text-primary tracking-wider uppercase mb-2 inline-block">
            Welcome back
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-[1.15] mb-4">
            Pick up right where you left off.
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Sign in to follow your orders, save your favorite stores, or manage your own shop.
          </p>
        </div>

        {/* Right Column - Card with LoginForm */}
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Sign in
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Use the email you registered with.
            </p>

            <LoginForm />
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
