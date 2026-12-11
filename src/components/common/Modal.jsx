import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1rem)] ${wide ? 'max-w-3xl' : 'max-w-xl'} border border-ink-700 bg-ink-900 p-0 text-paper shadow-2xl shadow-black/50 backdrop:bg-black/65`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-ink-800 px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-semibold text-paper">{title}</h2>
        <button type="button" aria-label="Close dialog" onClick={onClose} className="flex size-8 items-center justify-center text-muted hover:bg-ink-800 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><X aria-hidden="true" size={16} /></button>
      </div>
      <div className="max-h-[calc(92dvh-3.5rem)] overflow-y-auto p-4 sm:p-5">{children}</div>
    </dialog>
  );
}
