import { useState, useEffect, useCallback } from 'react';

/**
 * Custom Hook #1: useLocalStorage
 * Synchronizes React state with browser localStorage safely.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [key, storedValue]);

  const resetValue = useCallback(() => {
    setStoredValue(initialValue);
  }, [initialValue]);

  return [storedValue, setStoredValue, resetValue];
}
