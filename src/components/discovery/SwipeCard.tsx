"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useCallback,
  useEffect,
} from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import { ArrowUp, BadgeCheck, MapPin } from "lucide-react";
import type { Profile, SwipeAction } from "@/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { PhotoCarousel } from "./PhotoCarousel";

export interface SwipeCardHandle {
  triggerSwipe: (action: SwipeAction) => void;
}

export interface SwipeCardProps {
  profile: Profile;
  photoIndex: number;
  onPhotoIndexChange: (index: number) => void;
  onSwipeComplete: (profile: Profile, action: SwipeAction) => void;
  onExpandProfile: () => void;
  onDragPreview?: (action: SwipeAction | null, progress: number) => void;
  workMode?: boolean;
  isTop?: boolean;
  disabled?: boolean;
}

function formatDistanceLabel(profile: Profile): string {
  if (profile.distance_km && profile.distance_km > 0) {
    const miles = Math.max(1, Math.round(profile.distance_km * 0.621371));
    return `${miles} ${miles === 1 ? "mile" : "miles"} away`;
  }
  return profile.city || "Nearby";
}

function isRecentlyActive(lastActiveAt: string): boolean {
  const ts = new Date(lastActiveAt).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts < 1000 * 60 * 60 * 24 * 2; // within 48h
}

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(
  function SwipeCard(
    {
      profile,
      photoIndex,
      onPhotoIndexChange,
      onSwipeComplete,
      onExpandProfile,
      onDragPreview,
      workMode = false,
      isTop = true,
      disabled = false,
    },
    ref
  ) {
    const prefersReducedMotion = useReducedMotion();
    const isExitingRef = useRef(false);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const rotate = useTransform(x, [-260, 0, 260], [-15, 0, 15]);
    const likeOpacity = useTransform(x, [25, 115], [0, 1]);
    const nopeOpacity = useTransform(x, [-115, -25], [1, 0]);
    const superOpacity = useTransform(y, [-115, -35], [1, 0]);

    // Notify parent of drag preview so ActionDock glows dynamically
    useEffect(() => {
      if (!isTop || !onDragPreview) return;
      const updatePreview = () => {
        const vx = x.get();
        const vy = y.get();
        if (Math.abs(vx) > Math.abs(vy) && Math.abs(vx) > 20) {
          onDragPreview(vx > 0 ? "like" : "nope", Math.min(1, Math.abs(vx) / 110));
        } else if (vy < -24 && Math.abs(vx) < 95) {
          onDragPreview("superlike", Math.min(1, Math.abs(vy) / 110));
        } else {
          onDragPreview(null, 0);
        }
      };
      const unsubX = x.on("change", updatePreview);
      const unsubY = y.on("change", updatePreview);
      return () => {
        unsubX();
        unsubY();
      };
    }, [isTop, onDragPreview, x, y]);

    // Reset motion values when profile changes
    useEffect(() => {
      isExitingRef.current = false;
      x.set(0);
      y.set(0);
      onDragPreview?.(null, 0);
    }, [profile.id, x, y, onDragPreview]);

    const performExit = useCallback(
      async (action: SwipeAction) => {
        if (isExitingRef.current || disabled) return;
        isExitingRef.current = true;
        onDragPreview?.(action, 1);

        const duration = prefersReducedMotion ? 0.14 : 0.3;
        if (action === "like") {
          await animate(x, 540, { duration, ease: [0.22, 1, 0.36, 1] });
        } else if (action === "nope") {
          await animate(x, -540, { duration, ease: [0.22, 1, 0.36, 1] });
        } else {
          await animate(y, -620, { duration, ease: [0.22, 1, 0.36, 1] });
        }
        onDragPreview?.(null, 0);
        onSwipeComplete(profile, action);
      },
      [disabled, onDragPreview, onSwipeComplete, prefersReducedMotion, profile, x, y]
    );

    useImperativeHandle(
      ref,
      () => ({
        triggerSwipe: (action: SwipeAction) => {
          void performExit(action);
        },
      }),
      [performExit]
    );

    const handleDragEnd = (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      if (isExitingRef.current || disabled) return;
      const offsetX = info.offset.x;
      const offsetY = info.offset.y;
      const velX = info.velocity.x;
      const velY = info.velocity.y;

      if (offsetX > 115 || velX > 520) {
        void performExit("like");
      } else if (offsetX < -115 || velX < -520) {
        void performExit("nope");
      } else if (offsetY < -115 || velY < -520) {
        void performExit("superlike");
      } else {
        animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
        animate(y, 0, { type: "spring", stiffness: 420, damping: 32 });
      }
    };

    const recentlyActive = isRecentlyActive(profile.last_active_at);
    const sharedSet = new Set(
      (profile.shared_interests || []).map((i) => i.toLowerCase())
    );
    const topInterests = profile.interests?.slice(0, 3) || [];

    return (
      <motion.article
        style={{ x, y, rotate: prefersReducedMotion ? 0 : rotate }}
        drag={isTop && !disabled}
        dragElastic={0.85}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        whileDrag={{ cursor: "grabbing" }}
        className={cn(
          "relative h-full w-full touch-none select-none overflow-hidden rounded-[16px] bg-[#161A20] shadow-[0_14px_40px_rgba(33,38,46,0.18)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.62)]",
          isTop && !disabled ? "cursor-grab" : "pointer-events-none"
        )}
        aria-label={`${profile.display_name}, ${profile.age}`}
      >
        <PhotoCarousel
          photos={profile.photos}
          alt={profile.display_name}
          activeIndex={photoIndex}
          onIndexChange={onPhotoIndexChange}
          workMode={workMode}
          interactiveZones={isTop}
          showArrowsOnHover={isTop}
        />

        {/* Swipe Stamp: LIKE */}
        <motion.div
          style={{ opacity: likeOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-11 z-30 -rotate-[18deg] rounded-[10px] border-[4px] border-[#21D07C] px-3.5 py-1 text-[34px] font-black leading-none tracking-[0.06em] text-[#21D07C] shadow-[0_0_24px_rgba(33,208,124,0.35)]"
        >
          LIKE
        </motion.div>

        {/* Swipe Stamp: NOPE */}
        <motion.div
          style={{ opacity: nopeOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-11 z-30 rotate-[18deg] rounded-[10px] border-[4px] border-[#FF4458] px-3.5 py-1 text-[34px] font-black leading-none tracking-[0.06em] text-[#FF4458] shadow-[0_0_24px_rgba(255,68,88,0.35)]"
        >
          NOPE
        </motion.div>

        {/* Swipe Stamp: SUPER LIKE */}
        <motion.div
          style={{ opacity: superOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-44 left-1/2 z-30 -translate-x-1/2 -rotate-[6deg] whitespace-nowrap rounded-[10px] border-[4px] border-[#21B8FF] px-3.5 py-1 text-[28px] font-black leading-none tracking-[0.06em] text-[#21B8FF] shadow-[0_0_26px_rgba(33,184,255,0.4)]"
        >
          SUPER LIKE
        </motion.div>

        {/* Bottom dark gradient scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[48%] bg-gradient-to-t from-black/90 via-black/50 to-transparent"
        />

        {/* Profile info overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 px-4 pb-4 pt-6 text-white">
          <div className="min-w-0 flex-1">
            {recentlyActive && (
              <div className="mb-1.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-white/95">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#21D07C] shadow-[0_0_8px_rgba(33,208,124,0.8)]"
                />
                <span>
                  Recently active
                  {profile.last_active_at
                    ? ` · ${formatRelativeTime(profile.last_active_at)}`
                    : ""}
                </span>
              </div>
            )}

            <div className="flex items-baseline gap-2">
              <h2 className="truncate text-[30px] font-extrabold leading-[1.08] tracking-[-0.02em] text-white">
                {profile.display_name}
              </h2>
              <span className="shrink-0 text-[25px] font-normal leading-none tabular-nums text-white/92">
                {profile.age}
              </span>
              {profile.verified && (
                <BadgeCheck
                  aria-label="Verified profile"
                  className="mb-0.5 h-5 w-5 shrink-0 text-[#21B8FF]"
                  fill="#21B8FF"
                  stroke="#FFFFFF"
                />
              )}
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[14px] text-white/88">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span className="truncate tabular-nums">
                {formatDistanceLabel(profile)}
                {profile.city && profile.distance_km ? ` · ${profile.city}` : ""}
              </span>
            </div>

            {profile.bio && (
              <p className="mt-1.5 line-clamp-2 text-[14px] leading-snug text-white/88">
                {profile.bio}
              </p>
            )}

            {topInterests.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {topInterests.map((interest) => {
                  const isShared = sharedSet.has(interest.toLowerCase());
                  return (
                    <span
                      key={interest}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[12px] font-medium backdrop-blur-sm",
                        isShared
                          ? "border border-[#FD267A]/70 bg-[#FD267A]/35 text-white"
                          : "border border-white/25 bg-black/30 text-white/92"
                      )}
                    >
                      {interest}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpandProfile();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Open ${profile.display_name}'s full profile`}
            title="Open profile (Up Arrow)"
            className="pointer-events-auto mb-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-md transition-[transform,background-color,border-color] duration-150 ease-out hover:scale-110 hover:border-white/70 hover:bg-white/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.6} />
          </button>
        </div>
      </motion.article>
    );
  }
);
