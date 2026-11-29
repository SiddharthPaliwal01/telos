'use client';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

type ToastOpts = { action?: string; onAction?: () => void };
const ToastContext = createContext<(msg: string, opts?: ToastOpts) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ msg: string; opts: ToastOpts; key: number } | null>(null);
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((msg: string, opts: ToastOpts = {}) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ msg, opts, key: Date.now() });
    setShow(true);
    timer.current = setTimeout(() => setShow(false), opts.action ? 6000 : 2600);
  }, []);

  return (
    <ToastContext value={notify}>
      {children}
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={show ? 'show' : ''}
        key={toast?.key}
      >
        {toast && <span>{toast.msg}</span>}
        {toast?.opts.action && (
          <button
            type="button"
            onClick={() => {
              setShow(false);
              toast.opts.onAction?.();
            }}
          >
            {toast.opts.action}
          </button>
        )}
      </div>
    </ToastContext>
  );
}

export const useToast = () => useContext(ToastContext);
