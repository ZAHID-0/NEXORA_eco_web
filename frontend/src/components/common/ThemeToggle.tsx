import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/theme/ThemeContext';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <span className={`relative flex h-7 w-[3.25rem] items-center rounded-full p-0.5 transition-colors ${isDark ? 'bg-slate-800' : 'bg-amber-100'}`}>
        <span className={`grid h-6 w-6 place-items-center rounded-full shadow-sm transition-transform duration-200 ${isDark ? 'translate-x-5 bg-slate-600 text-blue-100' : 'translate-x-0 bg-white text-amber-500'}`}>
          {isDark ? <Moon size={14} /> : <Sun size={14} />}
        </span>
      </span>
      <span className="hidden sm:inline">{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
}

export default ThemeToggle;
