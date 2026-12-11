import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

function Toast({ item, onDismiss }) {
  const Icon = item.type === 'error' ? XCircle : item.type === 'warning' ? Info : CheckCircle2;
  const tone = item.type === 'error' ? 'text-red-700' : item.type === 'warning' ? 'text-amber-700' : 'text-lime-500';
  return (
    <div role={item.type === 'error' ? 'alert' : 'status'} className="flex items-start gap-3 border border-ink-700 bg-ink-900 p-3.5 text-paper shadow-xl shadow-black/25">
      <Icon aria-hidden="true" size={17} className={`mt-0.5 shrink-0 ${tone}`} />
      <p className="min-w-0 flex-1 text-xs leading-5">{item.message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(item.id)} className="flex size-7 items-center justify-center text-muted hover:bg-ink-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300">
        <X aria-hidden="true" size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setItems((current) => [...current, { id, message, type }]);
    window.setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);
  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div aria-label="Notifications" className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
        {items.map((item) => <div className="pointer-events-auto" key={item.id}><Toast item={item} onDismiss={dismiss} /></div>)}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast must be used within a ToastProvider.');
  return notify;
}
