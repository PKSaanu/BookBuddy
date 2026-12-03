'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBookmarkFilled,
  IconCheck,
  IconInfoCircle,
  IconTrophy,
} from '@tabler/icons-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';
export type ToastIcon = 'bookmark' | 'trophy' | 'default';

export interface ToastOptions {
  variant?: ToastVariant;
  title?: string;
  message: string;
  duration?: number;
  icon?: ToastIcon;
}

interface ToastItem extends Required<Pick<ToastOptions, 'variant' | 'title' | 'message' | 'duration' | 'icon'>> {
  id: string;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
  dismissToast: (id: string) => void;
  toast: {
    success: (message: string, title?: string, duration?: number, icon?: ToastIcon) => void;
    error: (message: string, title?: string, duration?: number) => void;
    warning: (message: string, title?: string, duration?: number, icon?: ToastIcon) => void;
    info: (message: string, title?: string, duration?: number) => void;
  };
}

const DEFAULT_TITLES: Record<ToastVariant, string> = {
  success: 'Done!',
  error: 'Something Went Wrong',
  warning: 'Heads Up!',
  info: 'Note',
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Record<string, NodeJS.Timeout>>({});

  const dismissToast = useCallback((id: string) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      variant = 'info',
      title,
      message,
      duration = 3200,
      icon = 'default',
    }: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const resolvedTitle = title ?? DEFAULT_TITLES[variant];

      setToasts((prev) => [
        ...prev.slice(-2), // keep up to 3 stacked toasts
        { id, variant, title: resolvedTitle, message, duration, icon },
      ]);

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const toast = useMemo(
    () => ({
      success: (
        message: string,
        title?: string,
        duration?: number,
        icon: ToastIcon = 'default'
      ) => showToast({ variant: 'success', message, title, duration, icon }),
      error: (message: string, title?: string, duration?: number) =>
        showToast({ variant: 'error', message, title, duration }),
      warning: (
        message: string,
        title?: string,
        duration?: number,
        icon: ToastIcon = 'default'
      ) => showToast({ variant: 'warning', message, title, duration, icon }),
      info: (message: string, title?: string, duration?: number) =>
        showToast({ variant: 'info', message, title, duration }),
    }),
    [showToast]
  );

  const value = useMemo(
    () => ({ showToast, dismissToast, toast }),
    [showToast, dismissToast, toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Global BookBuddy Toast Container */}
      <div
        aria-live="polite"
        className="fixed top-6 right-4 left-4 sm:left-auto sm:right-8 z-[500] max-w-md sm:w-[400px] flex flex-col gap-3 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((item) => {
            const badgeStyle =
              item.icon === 'trophy'
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                : item.variant === 'success'
                  ? 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30'
                  : item.variant === 'error'
                    ? 'bg-red-400/20 text-red-300 border-red-400/30'
                    : item.variant === 'warning'
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                      : 'bg-indigo-400/20 text-indigo-200 border-indigo-400/30';

            const renderIcon = () => {
              if (item.icon === 'bookmark') return <IconBookmarkFilled size={20} />;
              if (item.icon === 'trophy') return <IconTrophy size={20} />;
              if (item.variant === 'success') return <IconCheck size={20} strokeWidth={2.5} />;
              if (item.variant === 'error') return <IconAlertCircle size={20} />;
              if (item.variant === 'warning') return <IconAlertTriangle size={20} />;
              return <IconInfoCircle size={20} />;
            };

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                className="pointer-events-auto w-full bg-[#10175b] text-white p-4 sm:p-5 rounded-2xl shadow-2xl border border-white/20 flex items-start gap-3.5 backdrop-blur-md"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${badgeStyle}`}
                >
                  {renderIcon()}
                </div>

                <div className="flex-1 min-w-0 pr-1">
                  <h4 className="text-sm font-bold tracking-tight text-white font-sans mb-1">
                    {item.title}
                  </h4>

                  <p className="text-xs text-white/80 leading-relaxed font-serif italic mb-3">
                    {item.message}
                  </p>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => dismissToast(item.id)}
                      className="px-3.5 py-1 bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
