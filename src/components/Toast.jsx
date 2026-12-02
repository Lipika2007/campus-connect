import { useCallback, useState } from 'react';
import { AlertIcon, CheckIcon, SparklesIcon, XIcon } from './Icons';
import { ToastContext } from './useToast';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => removeToast(id), 3400);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && <CheckIcon size={16} />}
            {t.type === 'error' && <AlertIcon size={16} />}
            {t.type === 'info' && <SparklesIcon size={16} />}
            <span style={{ flex: 1 }}>{t.message}</span>
            <button
              type="button"
              className="input-trailing"
              style={{ position: 'static', width: 24, height: 24 }}
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
            >
              <XIcon size={13} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
