import { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => remove(id), 4200);
  }, [remove]);

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-rose-300 shrink-0" />,
    info: <Info className="h-4 w-4 text-gold shrink-0" />,
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="pointer-events-auto flex items-center gap-3 rounded-xl bg-charcoal text-ivory px-4 py-3 shadow-editorial border border-gold/25 text-sm"
            >
              {icons[t.type] || icons.info}
              <span className="flex-1 leading-snug">{t.message}</span>
              <button onClick={() => remove(t.id)} aria-label="Dismiss notification" className="text-ivory/60 hover:text-ivory">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
