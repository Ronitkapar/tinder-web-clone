"use client";

import { useEffect, useState } from "react";
import { Flag, X } from "lucide-react";
import { cn } from "@/lib/utils";

const REPORT_REASONS = [
  {
    id: "Fake profile",
    description: "Impersonation, stolen photos, or bot activity",
  },
  {
    id: "Inappropriate messages",
    description: "Unwanted explicit or offensive messages",
  },
  {
    id: "Harassment",
    description: "Threats, bullying, or repeated unwanted contact",
  },
  {
    id: "Spam",
    description: "Scams, links, or commercial promotion",
  },
  {
    id: "Other",
    description: "Something else that violates our guidelines",
  },
];

export interface ReportModalProps {
  isOpen: boolean;
  targetName: string;
  onClose: () => void;
  onSubmit: (kind: "report" | "block", reason: string) => void | Promise<void>;
}

export function ReportModal({
  isOpen,
  targetName,
  onClose,
  onSubmit,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [details, setDetails] = useState<string>("");
  const [alsoBlock, setAlsoBlock] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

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

  async function handleConfirm() {
    if (!selectedReason) return;
    setSubmitting(true);
    try {
      const fullReason = details.trim()
        ? `${selectedReason}: ${details.trim()}`
        : selectedReason;
      await onSubmit(alsoBlock ? "block" : "report", fullReason);
      setSelectedReason("");
      setDetails("");
      setAlsoBlock(true);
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
        aria-labelledby="report-modal-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E8EBEE] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.28)] dark:border-[#2A3038] dark:bg-[#111418]"
      >
        <div className="flex items-start justify-between px-6 pt-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#106BFF]/10 text-[#106BFF] dark:bg-[#106BFF]/20 dark:text-[#66A3FF]">
            <Flag className="h-5 w-5" />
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
            id="report-modal-title"
            className="text-[20px] font-bold tracking-tight text-[#21262E] dark:text-[#F0F2F4]"
          >
            Report {targetName}
          </h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#656E7B] dark:text-[#939BA7]">
            We will not tell {targetName} that you submitted this report.
          </p>

          <fieldset className="mt-4 space-y-2">
            <legend className="sr-only">Report reason</legend>
            {REPORT_REASONS.map((item) => {
              const active = selectedReason === item.id;
              return (
                <label
                  key={item.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition-colors duration-150",
                    active
                      ? "border-[#FD267A] bg-[#FD267A]/[0.06] dark:bg-[#FD267A]/15"
                      : "border-[#E8EBEE] hover:bg-[#F8F9FA] dark:border-[#21262E] dark:hover:bg-[#1A1E24]"
                  )}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={item.id}
                    checked={active}
                    onChange={() => setSelectedReason(item.id)}
                    className="mt-1 h-4 w-4 accent-[#FD267A]"
                  />
                  <div className="min-w-0">
                    <span className="block text-[14px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
                      {item.id}
                    </span>
                    <span className="block text-[13px] text-[#656E7B] dark:text-[#939BA7]">
                      {item.description}
                    </span>
                  </div>
                </label>
              );
            })}
          </fieldset>

          {selectedReason === "Other" && (
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
                Additional details
              </span>
              <textarea
                rows={3}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Tell us what happened..."
                className="w-full resize-none rounded-xl border border-[#D4D8DE] bg-white px-3.5 py-2.5 text-[14px] text-[#21262E] placeholder:text-[#656E7B] transition-colors duration-150 focus:border-[#FD267A] focus:outline-none dark:border-[#2C323B] dark:bg-[#0B0D10] dark:text-[#F0F2F4] dark:placeholder:text-[#939BA7]"
              />
            </label>
          )}

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-[#F8F9FA] px-3.5 py-3 dark:bg-[#161A20]">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(event) => setAlsoBlock(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#FD267A]"
            />
            <span className="text-[13px] leading-snug text-[#21262E] dark:text-[#F0F2F4]">
              Also block {targetName} and remove them from my matches
            </span>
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
              onClick={() => void handleConfirm()}
              disabled={!selectedReason || submitting}
              className="rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-6 py-2.5 text-[14px] font-semibold text-white transition-opacity duration-150 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? "Submitting..." : "Submit report"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
