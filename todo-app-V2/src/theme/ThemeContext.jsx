import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
const ThemeContext = createContext(null);
const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('todo-app:theme', systemTheme());
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}
export function useTheme() { const value = useContext(ThemeContext); if (!value) throw new Error('useTheme должен вызываться внутри ThemeProvider'); return value; }
