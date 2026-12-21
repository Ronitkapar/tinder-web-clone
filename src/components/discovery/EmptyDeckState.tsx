"use client";

import { Compass, RotateCcw, RefreshCw } from "lucide-react";
import { getPrimaryPhotoUrl } from "@/lib/utils";
import type { Profile } from "@/types";

export interface EmptyDeckStateProps {
  currentUser?: Profile | null;
  activeExploreTag?: string | null;
  canRewind?: boolean;
  onRefresh?: () => void;
  onClearExploreTag?: () => void;
  onOpenExplore?: () => void;
  onRewind?: () => void;
  workMode?: boolean;
}

export function EmptyDeckState({
  currentUser,
  activeExploreTag,
  canRewind = false,
  onRefresh,
  onClearExploreTag,
  onOpenExplore,
  onRewind,
  workMode = false,
}: EmptyDeckStateProps) {
  const avatarUrl = getPrimaryPhotoUrl(currentUser);

  return (
    <div className="flex h-full w-full max-w-[400px] flex-col items-center justify-center rounded-[16px] border border-[#E8EBEE] bg-white px-7 py-10 text-center shadow-[0_12px_36px_rgba(33,38,46,0.08)] dark:border-[#21262E] dark:bg-[#171B21] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
      {/* Subtle concentric radar rings */}
      <div className="relative mb-7 flex h-36 w-36 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#FD267A]/20 bg-[#FD267A]/[0.04] motion-safe:animate-ping [animation-duration:2.8s]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-4 rounded-full border border-[#FD267A]/25 bg-[#FD267A]/[0.06]"
        />
        <div className="relative z-10 h-20 w-20 overflow-hidden rounded-full border-[3px] border-white bg-gradient-to-br from-[#FD267A] to-[#FF6036] shadow-[0_8px_24px_rgba(253,38,122,0.28)] dark:border-[#171B21]">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={currentUser?.display_name || "Your profile"}
              className={`h-full w-full object-cover object-top ${workMode ? "blur-md" : ""}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-extrabold text-white">
              {(currentUser?.display_name || "Y").slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
      </div>

      <h2 className="text-[20px] font-bold tracking-tight text-[#21262E] dark:text-[#F0F2F4]">
        {activeExploreTag
          ? "No more profiles in this category"
          : "You've seen everyone nearby"}
      </h2>
      <p className="mt-2 max-w-[280px] text-[14px] leading-relaxed text-[#5C6573] dark:text-[#9BA3B0]">
        {activeExploreTag
          ? "Switch back to your full deck or pick another vibe in Explore."
          : "Check back soon, widen your preferences, or rewind your last swipe."}
      </p>

      <div className="mt-7 flex w-full max-w-[260px] flex-col gap-2.5">
        {activeExploreTag && onClearExploreTag ? (
          <button
            type="button"
            onClick={onClearExploreTag}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(253,38,122,0.28)] transition-[transform,opacity] duration-150 ease-out hover:opacity-95 active:scale-[0.98]"
          >
            Back to all profiles
          </button>
        ) : onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(253,38,122,0.28)] transition-[transform,opacity] duration-150 ease-out hover:opacity-95 active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh deck
          </button>
        ) : null}

        {canRewind && onRewind && (
          <button
            type="button"
            onClick={onRewind}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E8EBEE] bg-[#F7F8FA] px-4 text-[13px] font-semibold text-[#21262E] transition-[background-color,border-color] duration-150 hover:bg-[#ECEFF3] dark:border-[#2A303A] dark:bg-[#21262E] dark:text-[#F0F2F4] dark:hover:bg-[#2A313C]"
          >
            <RotateCcw className="h-4 w-4 text-[#D9A700]" />
            Rewind last swipe
          </button>
        )}

        {onOpenExplore && (
          <button
            type="button"
            onClick={onOpenExplore}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[13px] font-semibold text-[#5C6573] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] dark:text-[#9BA3B0] dark:hover:bg-[#21262E] dark:hover:text-[#F0F2F4]"
          >
            <Compass className="h-4 w-4 text-[#FD267A]" />
            Browse Explore
          </button>
        )}
      </div>
    </div>
  );
}
