"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info" | "boost";

export interface ToastItem {
  id: string;
  message: string;
  kind?: ToastKind;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5 pointer-events-none max-w-[360px]"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const kind = toast.kind ?? "info";
          const Icon =
            kind === "success"
              ? CheckCircle2
              : kind === "error"
                ? AlertCircle
                : kind === "boost"
                  ? Sparkles
                  : Info;

          const accent =
            kind === "success"
              ? "text-like"
              : kind === "error"
                ? "text-nope"
                : kind === "boost"
                  ? "text-boost"
                  : "text-superlike";

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-line shadow-elevated text-[14px] font-medium text-ink"
            >
              <Icon className={`w-4.5 h-4.5 shrink-0 ${accent}`} />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="text-ink-muted hover:text-ink transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
