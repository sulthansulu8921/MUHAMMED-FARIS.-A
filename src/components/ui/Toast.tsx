'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[10000] flex flex-col gap-3 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-4 rounded-xl border shadow-2xl flex items-center justify-between gap-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-zinc-900/95 border-emerald-500/40 text-emerald-300'
              : toast.type === 'error'
              ? 'bg-zinc-900/95 border-rose-500/40 text-rose-300'
              : 'bg-zinc-900/95 border-blue-500/40 text-blue-300'
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === 'success' && <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <AlertCircle size={20} className="text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info size={20} className="text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
          </div>

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-zinc-500 hover:text-white transition-colors"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
