"use client";

import { useEffect, useState } from "react";
import { UserMinus, X } from "lucide-react";

const UNMATCH_REASONS = [
  "No reason",
  "We didn't click",
  "Inappropriate behavior",
  "Met someone else",
  "Matched by mistake",
];

export interface UnmatchModalProps {
  isOpen: boolean;
  matchName: string;
  onClose: () => void;
  onConfirm: (reason?: string) => void | Promise<void>;
}

export function UnmatchModal({
  isOpen,
  matchName,
  onClose,
  onConfirm,
}: UnmatchModalProps) {
  const [reason, setReason] = useState("No reason");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await onConfirm(reason === "No reason" ? undefined : reason);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unmatch-modal-title"
        className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E8EBEE] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.28)] dark:border-[#2A3038] dark:bg-[#111418]"
      >
        <div className="flex items-start justify-between px-6 pt-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF4458]/10 text-[#D92D46] dark:bg-[#FF4458]/20 dark:text-[#FF6B7B]">
            <UserMinus className="h-6 w-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-full p-2 text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] disabled:opacity-50 dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 pb-6 pt-4">
          <h3
            id="unmatch-modal-title"
            className="text-[20px] font-bold tracking-tight text-[#21262E] dark:text-[#F0F2F4]"
          >
            Unmatch with {matchName}?
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-[#656E7B] dark:text-[#939BA7]">
            This will remove {matchName} from your matches and hide your
            conversation history. This action cannot be undone.
          </p>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
              Reason (optional)
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="w-full rounded-xl border border-[#D4D8DE] bg-white px-3.5 py-2.5 text-[14px] text-[#21262E] transition-colors duration-150 focus:border-[#FD267A] focus:outline-none dark:border-[#2C323B] dark:bg-[#0B0D10] dark:text-[#F0F2F4]"
            >
              {UNMATCH_REASONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border border-[#D4D8DE] px-5 py-2.5 text-[14px] font-semibold text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] disabled:opacity-50 dark:border-[#2C323B] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              className="rounded-full bg-[#D92D46] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#C1223A] disabled:opacity-60"
            >
              {submitting ? "Unmatching..." : "Unmatch"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
