import { useEffect, useState } from 'react';
import type { z } from 'zod';

export function useLocalStorage<T>(key: string, initialValue: T, schema: z.ZodType<T>) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return initialValue;
      const parsed = schema.safeParse(JSON.parse(saved));
      return parsed.success ? parsed.data : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Настройка продолжает работать в памяти, если хранилище недоступно.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
