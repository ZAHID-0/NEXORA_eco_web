import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';

interface AuthLayoutProps {
  children?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const isSignUp = location.pathname.includes('signup');

  return (
    <div className="min-h-screen flex flex-col bg-background text-gray-900">
      {/* Top Bar */}
      <header className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-18 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-white font-black text-base flex items-center justify-center shadow-xs">
              N
            </div>
            <span className="font-bold text-gray-900 tracking-wider text-base">
              N E X O R A
            </span>
          </Link>

          {/* Right helper links */}
          <div className="flex items-center gap-4">
            <div className="text-xs text-gray-500 hidden sm:block">
              {isSignUp ? (
                <>
                  Already a member?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-primary hover:underline ml-1"
                  >
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to Nexora?{' '}
                  <Link
                    to="/signup"
                    className="font-semibold text-primary hover:underline ml-1"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle theme"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition"
            >
              {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-8">
        {children}
      </main>
    </div>
  );
};

export default AuthLayout;
