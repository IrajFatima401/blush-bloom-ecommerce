import { useEffect } from 'react';

/**
 * Custom Hook #3: useKeyboardShortcut
 * Binds Escape and Cmd/Ctrl+K shortcuts cleanly via useEffect cleanup.
 */
export function useKeyboardShortcut({ onEscape, onCommandK }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && onEscape) {
        onEscape(event);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (onCommandK) {
          event.preventDefault();
          onCommandK(event);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEscape, onCommandK]);
}
