import { useCallback, useEffect, useState, type ReactNode } from 'react';

type ModalProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

export const Modal = ({ title, open, onClose, children, className = 'max-w-2xl' }: ModalProps) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl ${className}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </section>
    </div>
  );
};

type ModalFormProps = {
  title: string;
  triggerLabel: string;
  children: ReactNode;
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
};

export const ModalForm = ({ title, triggerLabel, children, open, onOpen, onClose }: ModalFormProps) => {
  const [triggeredOpen, setTriggeredOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = Boolean(open || triggeredOpen);

  const close = useCallback(() => {
    setTriggeredOpen(false);
    onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTriggeredOpen(true);
          if (isControlled) onOpen?.();
        }}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        {triggerLabel}
      </button>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-end">
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar modal"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                  <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            {children}
          </section>
        </div>
      )}
    </>
  );
};

type IconButtonProps = {
  label: string;
  onClick: () => void;
  tone?: 'neutral' | 'danger';
};

export const IconButton = ({ label, onClick, tone = 'neutral' }: IconButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`rounded-lg border p-2 transition focus:outline-none focus:ring-2 focus:ring-offset-1 ${
      tone === 'danger'
        ? 'border-red-200 text-red-600 hover:bg-red-50 focus:ring-red-400'
        : 'border-slate-200 text-slate-600 hover:bg-slate-100 focus:ring-slate-400'
    }`}
  >
    {tone === 'danger' ? (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
        <path d="M4.5 6h11M8 6V4.5h4V6m-6.5 0 .7 10h7.6l.7-10M8.2 9v4.5m3.6-4.5v4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
        <path d="m12.9 4.1 3 3M5 15l.6-3.1L13.8 3.7a1.4 1.4 0 0 1 2 0l.5.5a1.4 1.4 0 0 1 0 2L8.1 14.4 5 15Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </button>
);

type ConfirmActionProps = {
  label: string;
  description: string;
  onConfirm: () => void | Promise<unknown>;
  pending?: boolean;
};

export const ConfirmAction = ({ label, description, onConfirm, pending = false }: ConfirmActionProps) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <IconButton label={label} tone="danger" onClick={() => { setError(null); setOpen(true); }} />
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <section role="alertdialog" aria-modal="true" aria-label={label} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-slate-900">{label}</h2>
            <p className="mt-2 text-sm text-slate-600">{description}</p>
            {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancelar
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={async () => {
                  try {
                    await onConfirm();
                    setOpen(false);
                  } catch (caught) {
                    setError(caught instanceof Error ? caught.message : 'No se pudo completar la acción.');
                  }
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {pending ? 'Eliminando…' : 'Confirmar eliminación'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
