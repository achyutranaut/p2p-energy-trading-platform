import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm"
      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 30,
        height: 30,
        padding: 0,
        borderRadius: 'var(--radius-md)',
        color: 'var(--text-secondary)',
        transition: 'color 0.2s ease, background-color 0.2s ease',
      }}
      aria-label="Toggle dark/light theme"
    >
      {theme === 'light' ? (
        <Moon size={15} style={{ transition: 'transform 0.3s ease' }} />
      ) : (
        <Sun size={15} style={{ color: 'var(--solar)', transition: 'transform 0.3s ease' }} />
      )}
    </button>
  );
}
