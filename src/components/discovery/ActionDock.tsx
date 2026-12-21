"use client";

import { RotateCcw, X, Star, Heart, Zap } from "lucide-react";
import type { SwipeAction } from "@/types";
import { cn } from "@/lib/utils";

export interface ActionDockProps {
  onRewind: () => void;
  onNope: () => void;
  onSuperLike: () => void;
  onLike: () => void;
  onBoost: () => void;
  canRewind?: boolean;
  disabled?: boolean;
  boostActive?: boolean;
  dragAction?: SwipeAction | null;
  dragProgress?: number;
  className?: string;
}

export function ActionDock({
  onRewind,
  onNope,
  onSuperLike,
  onLike,
  onBoost,
  canRewind = false,
  disabled = false,
  boostActive = false,
  dragAction = null,
  dragProgress = 0,
  className,
}: ActionDockProps) {
  const nopeActive = dragAction === "nope" && dragProgress > 0.12;
  const likeActive = dragAction === "like" && dragProgress > 0.12;
  const superActive = dragAction === "superlike" && dragProgress > 0.12;

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-3.5 sm:gap-4",
        className
      )}
      role="group"
      aria-label="Profile actions"
    >
      {/* Rewind */}
      <button
        type="button"
        onClick={onRewind}
        disabled={disabled || !canRewind}
        aria-label="Rewind last swipe"
        title="Rewind (Z)"
        className={cn(
          "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#E8EBEE] bg-white shadow-[0_6px_18px_rgba(33,38,46,0.10)] transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-150 ease-out dark:border-[#2A303A] dark:bg-[#1A1E24] dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)]",
          canRewind && !disabled
            ? "text-[#F5C518] hover:scale-110 hover:border-[#F5C518]/60 hover:bg-[#FFFBEB] active:scale-95 dark:hover:bg-[#2A2412]"
            : "cursor-not-allowed text-[#C3C9D2] opacity-70 shadow-none dark:text-[#4B5360]"
        )}
      >
        <RotateCcw className="h-[22px] w-[22px]" strokeWidth={2.5} />
      </button>

      {/* Nope */}
      <button
        type="button"
        onClick={onNope}
        disabled={disabled}
        aria-label="Nope"
        title="Nope (Left Arrow)"
        className={cn(
          "flex h-[60px] w-[60px] cursor-pointer items-center justify-center rounded-full border bg-white shadow-[0_8px_22px_rgba(33,38,46,0.12)] transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#1A1E24] dark:shadow-[0_8px_22px_rgba(0,0,0,0.5)]",
          nopeActive
            ? "scale-110 border-[#FF4458] bg-[#FF4458] text-white shadow-[0_10px_28px_rgba(255,68,88,0.42)] dark:bg-[#FF4458]"
            : "border-[#E8EBEE] text-[#FF4458] hover:scale-110 hover:border-[#FF4458]/50 hover:bg-[#FFF1F3] dark:border-[#2A303A] dark:hover:bg-[#2B171B]"
        )}
      >
        <X className="h-8 w-8" strokeWidth={3} />
      </button>

      {/* Super Like */}
      <button
        type="button"
        onClick={onSuperLike}
        disabled={disabled}
        aria-label="Super Like"
        title="Super Like (Enter)"
        className={cn(
          "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border bg-white shadow-[0_6px_18px_rgba(33,38,46,0.10)] transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#1A1E24] dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)]",
          superActive
            ? "scale-110 border-[#21B8FF] bg-[#21B8FF] text-white shadow-[0_10px_26px_rgba(33,184,255,0.45)] dark:bg-[#21B8FF]"
            : "border-[#E8EBEE] text-[#21B8FF] hover:scale-110 hover:border-[#21B8FF]/55 hover:bg-[#EDF9FF] dark:border-[#2A303A] dark:hover:bg-[#112633]"
        )}
      >
        <Star
          className="h-[22px] w-[22px]"
          strokeWidth={2.3}
          fill={superActive ? "currentColor" : "currentColor"}
        />
      </button>

      {/* Like */}
      <button
        type="button"
        onClick={onLike}
        disabled={disabled}
        aria-label="Like"
        title="Like (Right Arrow)"
        className={cn(
          "flex h-[60px] w-[60px] cursor-pointer items-center justify-center rounded-full border bg-white shadow-[0_8px_22px_rgba(33,38,46,0.12)] transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#1A1E24] dark:shadow-[0_8px_22px_rgba(0,0,0,0.5)]",
          likeActive
            ? "scale-110 border-[#21D07C] bg-[#21D07C] text-white shadow-[0_10px_28px_rgba(33,208,124,0.42)] dark:bg-[#21D07C]"
            : "border-[#E8EBEE] text-[#21D07C] hover:scale-110 hover:border-[#21D07C]/50 hover:bg-[#EEFCF5] dark:border-[#2A303A] dark:hover:bg-[#12291E]"
        )}
      >
        <Heart className="h-7 w-7" strokeWidth={2.2} fill="currentColor" />
      </button>

      {/* Boost */}
      <button
        type="button"
        onClick={onBoost}
        disabled={disabled}
        aria-label={boostActive ? "Boost active" : "Boost profile"}
        title={boostActive ? "Boost active" : "Boost"}
        className={cn(
          "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border bg-white shadow-[0_6px_18px_rgba(33,38,46,0.10)] transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#1A1E24] dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)]",
          boostActive
            ? "scale-105 border-[#9B51E0] bg-[#9B51E0] text-white shadow-[0_8px_24px_rgba(155,81,224,0.45)] dark:bg-[#9B51E0]"
            : "border-[#E8EBEE] text-[#9B51E0] hover:scale-110 hover:border-[#9B51E0]/55 hover:bg-[#F6F0FD] dark:border-[#2A303A] dark:hover:bg-[#241833]"
        )}
      >
        <Zap className="h-[22px] w-[22px]" strokeWidth={2.2} fill="currentColor" />
      </button>
    </div>
  );
}
