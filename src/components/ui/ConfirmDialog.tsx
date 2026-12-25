import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4 animate-fade-in">
      <div
        className="w-full max-w-md bg-white border border-[#E6E1D6] rounded-xl shadow-xl overflow-hidden animate-scale-in"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E1D6]">
          <h3 className="text-base font-semibold text-[#141619]">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#68645E] hover:text-[#141619] p-1.5 rounded-lg hover:bg-[#F7F5F0]"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-[#68645E] leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 bg-[#F7F5F0]/70 border-t border-[#E6E1D6]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-[#141619] bg-white border border-[#E6E1D6] rounded-lg hover:bg-[#F7F5F0]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-medium rounded-lg active:scale-[0.98] ${
              destructive
                ? 'bg-rose-700 text-white hover:bg-rose-800'
                : 'bg-[#141619] text-white hover:bg-[#2A2D32]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
