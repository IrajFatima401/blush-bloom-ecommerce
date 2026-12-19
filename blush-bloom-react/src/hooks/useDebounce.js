import { useState, useEffect } from 'react';

/**
 * Custom Hook #2: useDebounce
 * Delays updating a rapidly changing value (e.g. live search input)
 * and exposes whether a debounce timer is currently pending.
 */
export function useDebounce(value, delayMs = 280) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (value === debouncedValue) {
      setIsPending(false);
      return undefined;
    }

    setIsPending(true);
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
      setIsPending(false);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs, debouncedValue]);

  return { debouncedValue, isPending };
}
