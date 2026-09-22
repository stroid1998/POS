import React from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ToastProps {
  type?: 'success' | 'warning' | 'error';
  message: string;
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ type = 'success', message, onClose }) => {
  const isSuccess = type === 'success';

  return (
    <div
      className={cn(
        'fixed bottom-20 md:bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm animate-bounce-short transition-all',
        isSuccess
          ? 'bg-emerald-900 border-emerald-700 text-white'
          : 'bg-amber-900 border-amber-700 text-white'
      )}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
      ) : (
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
      )}
      <span className="font-medium text-xs sm:text-sm">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 text-slate-300 hover:text-white rounded-lg transition-colors ml-2"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
