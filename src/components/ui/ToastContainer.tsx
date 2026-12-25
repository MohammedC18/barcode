import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePortal } from '../../store/PortalContext';

export function ToastContainer() {
  const { toasts, dismissToast } = usePortal();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const iconColor =
          toast.type === 'success'
            ? 'text-emerald-700'
            : toast.type === 'error'
              ? 'text-rose-700'
              : 'text-[#B89352]';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-slide-in-right flex items-start gap-3 bg-white border border-[#E6E1D6] rounded-xl p-4 shadow-lg"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#141619]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#68645E] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#68645E] hover:text-[#141619] p-1 rounded-md hover:bg-[#F7F5F0]"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
