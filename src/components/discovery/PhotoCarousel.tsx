"use client";

import { useState, useCallback, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProfilePhoto } from "@/types";
import { cn } from "@/lib/utils";

export interface PhotoCarouselProps {
  photos: ProfilePhoto[];
  alt: string;
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  workMode?: boolean;
  className?: string;
  showArrowsOnHover?: boolean;
  interactiveZones?: boolean;
  priority?: boolean;
  roundedClassName?: string;
}

const FALLBACK_GRADIENT =
  "linear-gradient(160deg, #FD267A 0%, #FF6036 52%, #2D1B3D 100%)";

export function PhotoCarousel({
  photos,
  alt,
  activeIndex: controlledIndex,
  onIndexChange,
  workMode = false,
  className,
  showArrowsOnHover = true,
  interactiveZones = true,
  roundedClassName = "rounded-[16px]",
}: PhotoCarouselProps) {
  const [internalIndex, setInternalIndex] = useState(0);

  const orderedPhotos = useMemo(() => {
    if (!photos || photos.length === 0) return [];
    return [...photos].sort((a, b) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return a.position - b.position;
    });
  }, [photos]);

  const total = orderedPhotos.length;
  const rawIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const safeIndex = total > 0 ? Math.min(Math.max(0, rawIndex), total - 1) : 0;

  const setIndex = useCallback(
    (next: number) => {
      if (total <= 1) return;
      const clamped = ((next % total) + total) % total;
      if (controlledIndex === undefined) {
        setInternalIndex(clamped);
      }
      onIndexChange?.(clamped);
    },
    [controlledIndex, onIndexChange, total]
  );

  const handlePrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIndex(safeIndex - 1);
    },
    [safeIndex, setIndex]
  );

  const handleNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIndex(safeIndex + 1);
    },
    [safeIndex, setIndex]
  );

  const activePhoto = orderedPhotos[safeIndex];

  return (
    <div
      className={cn(
        "group relative h-full w-full select-none overflow-hidden bg-[#1D2127]",
        roundedClassName,
        className
      )}
    >
      {activePhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={activePhoto.id || activePhoto.url}
          src={activePhoto.url}
          alt={`${alt}, photo ${safeIndex + 1} of ${total}`}
          draggable={false}
          className={cn(
            "h-full w-full object-cover object-top transition-[transform,filter,opacity] duration-200 ease-out",
            workMode && "scale-105 blur-xl brightness-90"
          )}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center text-white/90",
            workMode && "blur-xl"
          )}
          style={{ background: FALLBACK_GRADIENT }}
          aria-label={alt}
        >
          <span className="text-5xl font-extrabold tracking-tight">
            {alt.slice(0, 1).toUpperCase()}
          </span>
        </div>
      )}

      {/* Subtle top scrim so white progress bars remain crisp over bright photos */}
      {total > 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />
      )}

      {/* Segmented progress indicator */}
      {total > 1 && (
        <div
          className="absolute inset-x-3 top-2.5 z-20 flex items-center gap-1"
          role="tablist"
          aria-label={`${alt} photos`}
        >
          {orderedPhotos.map((photo, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={photo.id || `${photo.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View photo ${idx + 1} of ${total}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(idx);
                }}
                className="group/bar flex h-4 flex-1 cursor-pointer items-center focus:outline-none"
              >
                <span
                  className={cn(
                    "block h-[3.5px] w-full rounded-full transition-[background-color,opacity,transform] duration-200",
                    isActive
                      ? "bg-white shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
                      : "bg-black/30 ring-1 ring-white/25 group-hover/bar:bg-white/60"
                  )}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Invisible left/right tap zones */}
      {total > 1 && interactiveZones && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={handlePrev}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-y-0 left-0 z-10 w-[42%] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
          />
          <button
            type="button"
            aria-label="Next photo"
            onClick={handleNext}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-y-0 right-0 z-10 w-[42%] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
          />
        </>
      )}

      {/* Hover chevron arrows */}
      {total > 1 && showArrowsOnHover && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={handlePrev}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-[opacity,transform,background-color] duration-150 ease-out hover:bg-black/65 active:scale-95 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white group-hover:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={handleNext}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-[opacity,transform,background-color] duration-150 ease-out hover:bg-black/65 active:scale-95 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white group-hover:opacity-100"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </>
      )}
    </div>
  );
}
