import React from 'react';
import { Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export function ToastStack() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-item"
          onClick={() => dismissToast(t.id)}
          role="status"
        >
          <Sparkles size={14} color="var(--gold-primary)" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
