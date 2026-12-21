"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Compass, X, Zap } from "lucide-react";
import type { Profile, SwipeAction } from "@/types";
import { EXPLORE_CATEGORIES } from "@/lib/constants";
import { getPrimaryPhotoUrl, cn } from "@/lib/utils";
import { SwipeCard, type SwipeCardHandle } from "./SwipeCard";
import { ActionDock } from "./ActionDock";
import { ExpandedProfile } from "./ExpandedProfile";
import { EmptyDeckState } from "./EmptyDeckState";

export interface DiscoveryDeckProps {
  profiles: Profile[];
  currentUser: Profile | null;
  loading?: boolean;
  canRewind?: boolean;
  activeExploreTag?: string | null;
  modalOpen?: boolean;
  workMode?: boolean;
  onSwipe: (profile: Profile, action: SwipeAction) => Promise<void> | void;
  onRewind: () => Promise<void> | void;
  onClearExploreTag?: () => void;
  onClearExplore?: () => void;
  onOpenExplore?: () => void;
  onRefresh?: () => void;
  onBoost?: () => void;
  onExpandChange?: (expanded: boolean) => void;
  onReport?: (profile: Profile, reason: string) => Promise<void> | void;
  onNotify?: (message: string, variant?: "info" | "success" | "boost") => void;
}

export function DiscoveryDeck({
  profiles,
  currentUser,
  loading = false,
  canRewind = false,
  activeExploreTag = null,
  modalOpen = false,
  workMode = false,
  onSwipe,
  onRewind,
  onClearExploreTag,
  onClearExplore,
  onOpenExplore,
  onRefresh,
  onBoost,
  onExpandChange,
  onReport,
  onNotify,
}: DiscoveryDeckProps) {
  const handleClearExplore = onClearExploreTag ?? onClearExplore;
  const prefersReducedMotion = useReducedMotion();
  const topCardRef = useRef<SwipeCardHandle>(null);

  const [cardState, setCardState] = useState<{
    profileId: string | null;
    photoIndex: number;
    expanded: boolean;
  }>({ profileId: null, photoIndex: 0, expanded: false });
  const [isSwiping, setIsSwiping] = useState(false);
  const [dragAction, setDragAction] = useState<SwipeAction | null>(null);
  const [dragProgress, setDragProgress] = useState(0);
  const [boostSecondsLeft, setBoostSecondsLeft] = useState(0);
  const [boostPulseKey, setBoostPulseKey] = useState(0);

  const activeProfile = profiles[0] ?? null;
  const activeProfileId = activeProfile?.id ?? null;
  const photoIndex =
    cardState.profileId === activeProfileId ? cardState.photoIndex : 0;
  const expanded =
    cardState.profileId === activeProfileId ? cardState.expanded : false;

  const setPhotoIndex = useCallback(
    (next: number | ((prev: number) => number)) => {
      setCardState((prev) => {
        const current = prev.profileId === activeProfileId ? prev.photoIndex : 0;
        const resolved = typeof next === "function" ? next(current) : next;
        const curExpanded = prev.profileId === activeProfileId ? prev.expanded : false;
        return { profileId: activeProfileId, photoIndex: resolved, expanded: curExpanded };
      });
    },
    [activeProfileId]
  );

  const setExpanded = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setCardState((prev) => {
        const current = prev.profileId === activeProfileId ? prev.expanded : false;
        const resolved = typeof next === "function" ? next(current) : next;
        const curPhoto = prev.profileId === activeProfileId ? prev.photoIndex : 0;
        return { profileId: activeProfileId, photoIndex: curPhoto, expanded: resolved };
      });
    },
    [activeProfileId]
  );
  const stackedPreviews = useMemo(() => profiles.slice(1, 3), [profiles]);

  const activeCategory = useMemo(() => {
    if (!activeExploreTag) return null;
    return (
      EXPLORE_CATEGORIES.find((cat) => cat.tag === activeExploreTag) ?? null
    );
  }, [activeExploreTag]);

  // Notify parent when expanded profile state changes
  useEffect(() => {
    onExpandChange?.(expanded);
  }, [expanded, onExpandChange]);

  // Boost countdown timer
  useEffect(() => {
    if (boostSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setBoostSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [boostSecondsLeft]);

  const handleDragPreview = useCallback(
    (action: SwipeAction | null, progress: number) => {
      setDragAction(action);
      setDragProgress(progress);
    },
    []
  );

  const handleSwipeComplete = useCallback(
    async (profile: Profile, action: SwipeAction) => {
      setIsSwiping(true);
      setDragAction(null);
      setDragProgress(0);
      try {
        await onSwipe(profile, action);
      } finally {
        setIsSwiping(false);
      }
    },
    [onSwipe]
  );

  const triggerAction = useCallback(
    (action: SwipeAction) => {
      if (!activeProfile || isSwiping) return;
      if (expanded) {
        // When expanded, collapse and commit directly
        setExpanded(false);
        void handleSwipeComplete(activeProfile, action);
        return;
      }
      topCardRef.current?.triggerSwipe(action);
    },
    [activeProfile, expanded, handleSwipeComplete, isSwiping, setExpanded]
  );

  const handleRewindClick = useCallback(() => {
    if (!canRewind || isSwiping) return;
    setExpanded(false);
    void onRewind();
  }, [canRewind, isSwiping, onRewind, setExpanded]);

  const handleBoostClick = useCallback(() => {
    setBoostPulseKey((k) => k + 1);
    setBoostSecondsLeft(30 * 60);
    onBoost?.();
    onNotify?.("Boost activated! You're a top profile for 30 minutes.", "boost");
  }, [onBoost, onNotify]);

  // Global keyboard shortcuts for desktop Tinder Web experience
  useEffect(() => {
    if (modalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!activeProfile && e.key !== "z" && e.key !== "Z" && e.key !== "Backspace") {
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          triggerAction("nope");
          break;
        case "ArrowRight":
          e.preventDefault();
          triggerAction("like");
          break;
        case "ArrowUp":
          e.preventDefault();
          if (activeProfile) setExpanded((prev) => !prev);
          break;
        case "ArrowDown":
        case "Escape":
          if (expanded) {
            e.preventDefault();
            setExpanded(false);
          }
          break;
        case "Enter":
          e.preventDefault();
          triggerAction("superlike");
          break;
        case " ":
          e.preventDefault();
          if (activeProfile && activeProfile.photos.length > 1) {
            setPhotoIndex((prev) => (prev + 1) % activeProfile.photos.length);
          }
          break;
        case "z":
        case "Z":
        case "Backspace":
          if (canRewind) {
            e.preventDefault();
            handleRewindClick();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProfile, canRewind, expanded, handleRewindClick, modalOpen, setExpanded, setPhotoIndex, triggerAction]);

  const formatBoostTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${rem.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 pb-3 pt-2.5">
      {/* Boost ripple pulse ring */}
      <AnimatePresence>
        {boostPulseKey > 0 && !prefersReducedMotion && (
          <motion.div
            key={boostPulseKey}
            aria-hidden="true"
            initial={{ scale: 0.55, opacity: 0.65 }}
            animate={{ scale: 1.9, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[4px] border-[#9B51E0] bg-[#9B51E0]/10"
          />
        )}
      </AnimatePresence>

      {/* Active Explore Filter / Boost Status Pill */}
      {(activeExploreTag || boostSecondsLeft > 0) && (
        <div className="z-20 mb-2.5 flex shrink-0 flex-wrap items-center justify-center gap-2">
          {activeExploreTag && (
            <div className="inline-flex h-8 items-center gap-2 rounded-full border border-[#E8EBEE] bg-white pl-3 pr-1.5 text-[13px] font-semibold text-[#21262E] shadow-sm dark:border-[#2A303A] dark:bg-[#1A1E24] dark:text-[#F0F2F4]">
              <Compass className="h-3.5 w-3.5 text-[#FD267A]" />
              <span>{activeCategory?.title || activeExploreTag}</span>
              {handleClearExplore && (
                <button
                  type="button"
                  onClick={handleClearExplore}
                  aria-label="Clear Explore filter"
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#F0F2F4] text-[#5C6573] transition-colors duration-150 hover:bg-[#E2E6EC] hover:text-[#21262E] dark:bg-[#2A303A] dark:text-[#B5BCC7] dark:hover:text-white"
                >
                  <X className="h-3 w-3" strokeWidth={2.6} />
                </button>
              )}
            </div>
          )}

          {boostSecondsLeft > 0 && (
            <div className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#9B51E0]/35 bg-[#9B51E0]/12 px-3 text-[13px] font-semibold text-[#7A2ECA] tabular-nums dark:bg-[#9B51E0]/20 dark:text-[#D4A8FF]">
              <Zap className="h-3.5 w-3.5" fill="currentColor" />
              <span>Boost active · {formatBoostTimer(boostSecondsLeft)}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Card Stage (clamped cleanly for 1280×720 and 1440×900 above-the-fold fit) */}
      <div className="relative z-10 flex w-full flex-1 min-h-0 items-center justify-center">
        <div
          className={cn(
            "relative flex h-[min(100%,640px)] w-full items-center justify-center",
            expanded ? "max-w-[440px]" : "max-w-[400px]"
          )}
        >
          {loading && profiles.length === 0 ? (
            <div className="flex h-full w-full flex-col justify-end overflow-hidden rounded-[16px] border border-[#E8EBEE] bg-white p-5 shadow-[0_12px_36px_rgba(33,38,46,0.08)] dark:border-[#21262E] dark:bg-[#171B21]">
              <div className="mb-auto mt-3 flex gap-1">
                <span className="h-1 flex-1 rounded-full bg-[#E8EBEE] dark:bg-[#2A303A]" />
                <span className="h-1 flex-1 rounded-full bg-[#E8EBEE] dark:bg-[#2A303A]" />
                <span className="h-1 flex-1 rounded-full bg-[#E8EBEE] dark:bg-[#2A303A]" />
              </div>
              <div className="h-7 w-44 animate-pulse rounded-md bg-[#E8EBEE] dark:bg-[#2A303A]" />
              <div className="mt-2 h-4 w-32 animate-pulse rounded-md bg-[#E8EBEE] dark:bg-[#2A303A]" />
              <div className="mt-3 h-4 w-full animate-pulse rounded-md bg-[#E8EBEE] dark:bg-[#2A303A]" />
            </div>
          ) : !activeProfile ? (
            <EmptyDeckState
              currentUser={currentUser}
              activeExploreTag={activeExploreTag}
              canRewind={canRewind}
              onRefresh={onRefresh}
              onClearExploreTag={handleClearExplore}
              onOpenExplore={onOpenExplore}
              onRewind={handleRewindClick}
              workMode={workMode}
            />
          ) : expanded ? (
            <ExpandedProfile
              profile={activeProfile}
              currentUser={currentUser}
              photoIndex={photoIndex}
              onPhotoIndexChange={setPhotoIndex}
              onClose={() => setExpanded(false)}
              onReport={onReport}
              onNotify={onNotify}
              workMode={workMode}
            />
          ) : (
            <div className="relative h-full w-full">
              {/* Stacked preview cards behind the active card */}
              {stackedPreviews
                .slice()
                .reverse()
                .map((preview, reversedIdx) => {
                  const depth = stackedPreviews.length - reversedIdx; // 1 or 2
                  const previewPhoto = getPrimaryPhotoUrl(preview);
                  return (
                    <div
                      key={preview.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px] bg-[#1A1F26] shadow-[0_10px_28px_rgba(33,38,46,0.12)] transition-[transform,opacity] duration-200 ease-out dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
                      style={{
                        transform: `translateY(${depth * 10}px) scale(${1 - depth * 0.04})`,
                        opacity: depth === 1 ? 0.92 : 0.65,
                        zIndex: 10 - depth,
                      }}
                    >
                      {previewPhoto && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewPhoto}
                          alt=""
                          className={cn(
                            "h-full w-full object-cover object-top",
                            workMode && "blur-xl"
                          )}
                        />
                      )}
                      <div className="absolute inset-0 bg-black/15" />
                    </div>
                  );
                })}

              {/* Active top swipeable card */}
              <div className="relative z-20 h-full w-full">
                <SwipeCard
                  key={activeProfile.id}
                  ref={topCardRef}
                  profile={activeProfile}
                  photoIndex={photoIndex}
                  onPhotoIndexChange={setPhotoIndex}
                  onSwipeComplete={handleSwipeComplete}
                  onExpandProfile={() => setExpanded(true)}
                  onDragPreview={handleDragPreview}
                  workMode={workMode}
                  isTop
                  disabled={isSwiping}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating 5-Button Action Dock */}
      {activeProfile && (
        <div className="relative z-20 mt-3.5 shrink-0">
          <ActionDock
            onRewind={handleRewindClick}
            onNope={() => triggerAction("nope")}
            onSuperLike={() => triggerAction("superlike")}
            onLike={() => triggerAction("like")}
            onBoost={handleBoostClick}
            canRewind={canRewind}
            disabled={isSwiping}
            boostActive={boostSecondsLeft > 0}
            dragAction={dragAction}
            dragProgress={dragProgress}
          />
        </div>
      )}
    </div>
  );
}
