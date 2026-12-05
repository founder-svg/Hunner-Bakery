import { useEffect, useState } from 'react';

export function usePersistentState(key, initialValue, validate) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!validate || validate(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed or unavailable storage and fall back to demo data.
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Demo data still works in memory when storage is unavailable.
    }
  }, [key, value]);

  return [value, setValue];
}
