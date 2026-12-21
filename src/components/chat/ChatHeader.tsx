"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  ChevronLeft,
  Flag,
  Info,
  MoreVertical,
  Shield,
  UserMinus,
  Video,
  X,
} from "lucide-react";
import type { Match } from "@/types";
import { cn, formatMatchDate, getPrimaryPhotoUrl } from "@/lib/utils";

export interface ChatHeaderProps {
  match: Match;
  workMode?: boolean;
  isProfilePanelOpen?: boolean;
  onBack?: () => void;
  onToggleProfilePanel?: () => void;
  onOpenSafety?: () => void;
  onOpenReport: () => void;
  onOpenUnmatch: () => void;
}

export function ChatHeader({
  match,
  workMode = false,
  isProfilePanelOpen = false,
  onBack,
  onToggleProfilePanel,
  onOpenSafety,
  onOpenReport,
  onOpenUnmatch,
}: ChatHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLDivElement | null>(null);

  const profile = match.other_profile;
  const avatarUrl = getPrimaryPhotoUrl(profile);
  const matchDate = formatMatchDate(match.created_at);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (videoOpen && videoRef.current && !videoRef.current.contains(target)) {
        setVideoOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setVideoOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, videoOpen]);

  const initial = profile.display_name.slice(0, 1).toUpperCase();

  return (
    <header className="relative z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-[#E8EBEE] bg-white px-4 dark:border-[#21262E] dark:bg-[#000000] sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to discovery"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FD267A] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleProfilePanel}
          aria-label={`View ${profile.display_name}'s profile`}
          className="group flex min-w-0 items-center gap-3 rounded-xl py-1 pr-2 text-left transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FD267A]"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#F0F2F4] ring-1 ring-[#E8EBEE] dark:bg-[#1A1E24] dark:ring-[#2A3038]">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.display_name}
                className={cn(
                  "h-full w-full object-cover transition-transform duration-200 motion-reduce:transition-none",
                  workMode ? "scale-110 blur-md saturate-50" : "group-hover:scale-105"
                )}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#656E7B] dark:text-[#939BA7]">
                {initial}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-[16px] font-bold leading-tight text-[#21262E] dark:text-[#F0F2F4]">
                {profile.display_name}
              </h2>
              <span className="shrink-0 text-[15px] font-normal tabular-nums text-[#656E7B] dark:text-[#939BA7]">
                {profile.age}
              </span>
              {profile.verified && (
                <BadgeCheck
                  className="h-[18px] w-[18px] shrink-0 fill-[#1D9BF0] text-white dark:text-[#000000]"
                  aria-label="Verified profile"
                />
              )}
            </div>
            <p className="truncate text-[13px] leading-snug text-[#656E7B] dark:text-[#939BA7]">
              You matched with {profile.display_name}
              {matchDate ? ` on ${matchDate}` : ""}
            </p>
          </div>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {/* Video call placeholder popover */}
        <div className="relative" ref={videoRef}>
          <button
            type="button"
            onClick={() => {
              setVideoOpen((prev) => !prev);
              setMenuOpen(false);
            }}
            aria-label="Video call"
            aria-expanded={videoOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#106BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FD267A] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#58A6FF]"
          >
            <Video className="h-5 w-5" />
          </button>

          {videoOpen && (
            <div
              role="dialog"
              aria-label="Face to Face video chat"
              className="absolute right-0 top-12 z-30 w-72 rounded-2xl border border-[#E8EBEE] bg-white p-4 shadow-[0_12px_32px_rgba(17,20,24,0.14)] dark:border-[#2A3038] dark:bg-[#111418] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#106BFF]/10 text-[#106BFF] dark:bg-[#106BFF]/20 dark:text-[#66A3FF]">
                    <Video className="h-4 w-4" />
                  </div>
                  <p className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
                    Face to Face
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  aria-label="Close popover"
                  className="rounded-full p-1 text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] dark:text-[#939BA7] dark:hover:bg-[#21262E] dark:hover:text-[#F0F2F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[13px] leading-relaxed text-[#656E7B] dark:text-[#939BA7]">
                Video calls are preview-only in this web demo. Break the ice with
                a message or reaction sticker first.
              </p>
            </div>
          )}
        </div>

        {/* Toggle profile panel button (primary toggle under xl) */}
        {onToggleProfilePanel && (
          <button
            type="button"
            onClick={onToggleProfilePanel}
            aria-label={isProfilePanelOpen ? "Hide profile" : "Show profile"}
            aria-pressed={isProfilePanelOpen}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FD267A] xl:hidden",
              isProfilePanelOpen
                ? "bg-[#FD267A]/10 text-[#D91B60] dark:bg-[#FD267A]/20 dark:text-[#FF6B9E]"
                : "text-[#656E7B] hover:bg-[#F0F2F4] hover:text-[#21262E] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
            )}
          >
            <Info className="h-5 w-5" />
          </button>
        )}

        {/* Overflow options menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setVideoOpen(false);
            }}
            aria-label="Conversation options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FD267A] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
          >
            <MoreVertical className="h-5 w-5" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-12 z-30 w-52 overflow-hidden rounded-2xl border border-[#E8EBEE] bg-white py-1.5 shadow-[0_12px_32px_rgba(17,20,24,0.14)] dark:border-[#2A3038] dark:bg-[#111418] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
            >
              {onToggleProfilePanel && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleProfilePanel();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
                >
                  <Info className="h-4 w-4 text-[#656E7B] dark:text-[#939BA7]" />
                  <span>{isProfilePanelOpen ? "Hide profile" : "View profile"}</span>
                </button>
              )}

              {onOpenSafety && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSafety();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
                >
                  <Shield className="h-4 w-4 text-[#106BFF] dark:text-[#66A3FF]" />
                  <span>Safety Center</span>
                </button>
              )}

              <div className="my-1 border-t border-[#E8EBEE] dark:border-[#21262E]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenReport();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
              >
                <Flag className="h-4 w-4 text-[#656E7B] dark:text-[#939BA7]" />
                <span>Report {profile.display_name}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenUnmatch();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-semibold text-[#D92D46] transition-colors duration-150 hover:bg-[#FF4458]/10 dark:text-[#FF6B7B] dark:hover:bg-[#FF4458]/15"
              >
                <UserMinus className="h-4 w-4" />
                <span>Unmatch</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
