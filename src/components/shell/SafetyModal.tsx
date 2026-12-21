"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleWorkMode?: () => void;
  workMode?: boolean;
}

const SAFETY_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Meet in public places",
    description:
      "For early dates, choose busy coffee shops or restaurants and arrange your own transportation.",
  },
  {
    icon: Lock,
    title: "Protect personal details",
    description:
      "Keep conversations on the app until you trust someone. Never share financial details or home addresses.",
  },
  {
    icon: AlertTriangle,
    title: "Report suspicious behavior",
    description:
      "Use the Report or Unmatch options inside any chat or profile to flag fake accounts or harassment immediately.",
  },
  {
    icon: CheckCircle2,
    title: "Look for Photo Verified badges",
    description:
      "Profiles with the blue checkmark have completed selfie verification to help confirm identity.",
  },
];

export function SafetyModal({
  isOpen,
  onClose,
  onToggleWorkMode,
  workMode = false,
}: SafetyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="safety-modal-title"
        >
          <motion.div
            className="w-full max-w-[460px] rounded-2xl bg-card border border-line shadow-elevated overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-line">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-tinder-gradient flex items-center justify-center text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2
                  id="safety-modal-title"
                  className="text-[18px] font-bold text-ink tracking-[-0.015em]"
                >
                  Safety Center
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Safety Center"
                className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-hover transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto tinder-scroll">
              <div className="space-y-4">
                {SAFETY_ITEMS.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-subtle flex items-center justify-center text-tinder-pink shrink-0 mt-0.5">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">
                        {title}
                      </h3>
                      <p className="text-[14px] text-ink-muted leading-relaxed mt-0.5">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {onToggleWorkMode && (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-line">
                  <div className="flex items-center gap-3 min-w-0">
                    <EyeOff className="w-5 h-5 text-ink-muted shrink-0" />
                    <div>
                      <p className="text-[14px] font-semibold text-ink">
                        Discreet Work Mode
                      </p>
                      <p className="text-[13px] text-ink-muted">
                        Blur photos and switch to a neutral overlay.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={workMode}
                    onClick={() => {
                      onToggleWorkMode();
                      onClose();
                    }}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-150 cursor-pointer shrink-0 ${
                      workMode ? "bg-tinder-pink" : "bg-line-strong"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-150 ${
                        workMode ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-subtle text-[13px] text-ink-secondary">
                <Phone className="w-4 h-4 text-tinder-pink shrink-0" />
                <span>
                  In immediate danger? Contact local emergency services right away.
                </span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-line flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-tinder-gradient text-white text-[14px] font-bold hover:opacity-95 transition-opacity duration-150 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
