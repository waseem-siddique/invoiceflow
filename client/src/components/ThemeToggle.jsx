import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

// `variant="dark-surface"` is for permanently-dark areas (sidebar, hero)
export default function ThemeToggle({ variant = 'default', className = '' }) {
  const { theme, toggle } = useTheme();
  const styles =
    variant === 'dark-surface'
      ? 'text-slate-400 hover:bg-white/10 hover:text-white'
      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600';
  return (
    <button
      onClick={toggle}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle theme"
      className={`rounded-lg p-2 transition ${styles} ${className}`}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
