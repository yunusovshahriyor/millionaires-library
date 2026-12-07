import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ExclamationTriangleIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';

export interface ConfirmOptions {
  title?: string;
  message: ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** danger = сурх (нест кардан), default = бунафш */
  variant?: 'danger' | 'default';
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/**
 * Ҷойгузини confirm()-и браузер бо диалоги худи сайт.
 * Истифода: const confirm = useConfirm(); if (!(await confirm({ message: '...' }))) return;
 */
export const useConfirm = (): ConfirmFn => {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm бояд дар дохили <ConfirmProvider> истифода шавад');
  return ctx;
};

export const ConfirmProvider = ({ children }: { children: ReactNode }) => {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    // Агар диалоги дигар кушода бошад, онро бекор мекунем
    resolverRef.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setOptions(opts);
    });
  }, []);

  const close = useCallback((result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setOptions(null);
  }, []);

  useEffect(() => {
    if (!options) return;
    cancelBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [options, close]);

  const danger = (options?.variant ?? 'danger') === 'danger';

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <div
          className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) close(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
            <div className="p-6 text-center">
              <div
                className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
                  danger ? 'bg-red-500/15 text-red-400' : 'bg-purple-500/15 text-purple-300'
                }`}
              >
                {danger ? (
                  <ExclamationTriangleIcon className="h-7 w-7" />
                ) : (
                  <QuestionMarkCircleIcon className="h-7 w-7" />
                )}
              </div>
              <h2 id="confirm-title" className="mb-2 text-xl font-bold text-white">
                {options.title ?? 'Тасдиқ кунед'}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 break-words">{options.message}</p>
            </div>
            <div className="flex gap-3 border-t border-white/10 bg-slate-950/40 px-6 py-4">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => close(false)}
                className="flex-1 rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                {options.cancelText ?? 'Бекор кардан'}
              </button>
              <button
                type="button"
                onClick={() => close(true)}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition focus:outline-none focus:ring-2 ${
                  danger
                    ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 focus:ring-red-400'
                    : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 focus:ring-purple-400'
                }`}
              >
                {options.confirmText ?? 'Ҳа'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
};
