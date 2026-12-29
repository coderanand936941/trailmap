import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, Sparkles, Info, X } from 'lucide-react';

interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'success' | 'xp' | 'info';
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 shadow-[4px_4px_0px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[4px_4px_0px_0px_#fde047] transition-all"
          >
            {t.tone === 'xp' ? (
              <Sparkles className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            ) : t.tone === 'info' ? (
              <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold leading-snug">{t.title}</p>
              {t.subtitle && <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t.subtitle}</p>}
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
