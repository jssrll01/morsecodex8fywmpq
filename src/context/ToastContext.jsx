import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { motionMs } from '../utils/format.js';

const Ctx = createContext(null);
const ICONS = { success: CircleCheck, error: TriangleAlert, info: Info };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setItems((a) => a.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((a) => a.filter((t) => t.id !== id)), motionMs(240));
  }, []);

  const push = useCallback((t) => {
    idRef.current += 1;
    const id = idRef.current;
    const item = { id, type: 'info', duration: 3200, ...t };
    setItems((a) => [...a.slice(-2), item]);
    if (item.duration > 0) setTimeout(() => dismiss(id), item.duration);
    return id;
  }, [dismiss]);

  const api = useMemo(() => {
    const fn = (t) => push(t);
    fn.success = (title, message) => push({ type: 'success', title, message });
    fn.error = (title, message) => push({ type: 'error', title, message, duration: 4800 });
    fn.info = (title, message) => push({ type: 'info', title, message });
    return fn;
  }, [push]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toasts" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <div key={t.id} className={'toast ' + t.type + (t.leaving ? ' leaving' : '')}>
              <span className="toast-ic"><Icon size={20} aria-hidden="true" /></span>
              <div className="toast-tx"><b>{t.title}</b>{t.message && <span>{t.message}</span>}</div>
              <button type="button" className="icon-btn" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}><X size={16} /></button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}
