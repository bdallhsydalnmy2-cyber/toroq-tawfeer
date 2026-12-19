import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Toast: React.FC = () => {
  const toast = useStore((s) => s.toast);
  const clearToast = useStore((s) => s.clearToast);

  if (!toast) return null;

  const styles = {
    success: 'bg-[#202124] text-white border-r-4 border-r-[#FFD600]',
    info: 'bg-[#202124] text-white border-r-4 border-r-white',
    error: 'bg-[#E60000] text-white border-r-4 border-r-[#FFD600]',
  }[toast.type];

  const Icon = {
    success: CheckCircle2,
    info: Info,
    error: AlertCircle,
  }[toast.type];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-6 md:right-auto z-[70] flex justify-center md:justify-start pointer-events-none"
    >
      <div
        key={toast.id}
        className={`animate-toast pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg max-w-md w-full md:w-auto ${styles}`}
      >
        <Icon className="w-5 h-5 shrink-0 text-[#FFD600]" />
        <span className="text-sm font-medium leading-snug flex-1">{toast.message}</span>
        <button
          onClick={clearToast}
          aria-label="إغلاق الإشعار"
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
