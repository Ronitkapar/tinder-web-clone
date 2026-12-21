"use client";

import { SHORTCUT_HINTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ShortcutHintBarProps {
  className?: string;
}

export function ShortcutHintBar({ className }: ShortcutHintBarProps) {
  return (
    <div
      className={cn(
        "hidden lg:flex items-center justify-center gap-5 px-4 py-2 text-[12px] font-semibold text-ink-muted select-none",
        className
      )}
      aria-label="Keyboard shortcuts"
    >
      {SHORTCUT_HINTS.map((hint) => (
        <span key={hint.code} className="inline-flex items-center gap-1.5">
          <kbd className="inline-flex items-center justify-center min-w-[22px] h-[20px] px-1.5 rounded-[5px] border border-line-strong bg-card text-[11px] font-bold text-ink-secondary shadow-[0_1px_0_rgba(17,20,24,0.08)]">
            {hint.keyLabel}
          </kbd>
          <span className="tracking-[0.01em]">{hint.action}</span>
        </span>
      ))}
    </div>
  );
}
