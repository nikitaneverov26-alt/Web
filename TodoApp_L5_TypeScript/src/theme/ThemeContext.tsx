import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import { z } from 'zod';
import { useLocalStorage } from '../hooks/useLocalStorage';

const themeSchema = z.enum(['light', 'dark']);
type Theme = z.infer<typeof themeSchema>;
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const [theme, setTheme] = useLocalStorage<Theme>('todo-app:theme', systemTheme, themeSchema);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ThemeContext value={{ theme, toggleTheme: () => setTheme((current) => current === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeContext>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme должен вызываться внутри ThemeProvider');
  return value;
}
