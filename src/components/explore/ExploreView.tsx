"use client";

import { useMemo } from "react";
import {
  HeartHandshake,
  Coffee,
  MoonStar,
  Plane,
  Music,
  UtensilsCrossed,
  Dumbbell,
  Palette,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { EXPLORE_CATEGORIES } from "@/lib/constants";
import type { ExploreCategory, ExploreIconName, Profile } from "@/types";
import { cn } from "@/lib/utils";

export interface ExploreViewProps {
  categories?: ExploreCategory[];
  activeTag?: string | null;
  categoryCounts?: Record<string, number>;
  profiles?: Profile[];
  workMode?: boolean;
  onSelectCategory: (tag: string | null) => void;
  onBack?: () => void;
}

const ICON_MAP: Record<ExploreIconName, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  HeartHandshake,
  Coffee,
  MoonStar,
  Plane,
  Music,
  UtensilsCrossed,
  Dumbbell,
  Palette,
};

const BASE_VIBES: Record<string, number> = {
  "serious-daters": 24,
  "coffee-date": 18,
  "night-owls": 15,
  travelers: 21,
  "music-lovers": 19,
  foodies: 22,
  fitness: 17,
  "creative-minds": 14,
};

export function ExploreView({
  categories = EXPLORE_CATEGORIES,
  activeTag = null,
  categoryCounts,
  profiles = [],
  workMode = false,
  onSelectCategory,
  onBack,
}: ExploreViewProps) {
  const computedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      if (categoryCounts && typeof categoryCounts[cat.tag] === "number") {
        counts[cat.tag] = categoryCounts[cat.tag];
      } else if (profiles.length > 0) {
        const matched = profiles.filter((p) =>
          p.explore_tags?.includes(cat.tag)
        ).length;
        counts[cat.tag] = matched || BASE_VIBES[cat.tag] || 12;
      } else {
        counts[cat.tag] = BASE_VIBES[cat.tag] || 12;
      }
    }
    return counts;
  }, [categories, categoryCounts, profiles]);

  return (
    <div className="h-full w-full overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[960px]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[28px] font-extrabold tracking-[-0.025em] text-[#21262E] dark:text-[#F0F2F4]">
              Explore
            </h2>
            <p className="mt-1 text-[14px] text-[#5C6573] dark:text-[#9BA3B0]">
              Pick a shared vibe to filter your discovery deck.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTag && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="h-9 cursor-pointer rounded-full border border-[#DCE1E7] bg-white px-4 text-[13px] font-semibold text-[#21262E] transition-colors duration-150 hover:bg-[#F4F6F8] dark:border-[#2A303A] dark:bg-[#1A1E24] dark:text-[#F0F2F4] dark:hover:bg-[#242A33]"
              >
                Clear filter
              </button>
            )}
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="h-9 cursor-pointer rounded-full border border-[#DCE1E7] bg-white px-4 text-[13px] font-semibold text-[#21262E] transition-colors duration-150 hover:bg-[#F4F6F8] dark:border-[#2A303A] dark:bg-[#1A1E24] dark:text-[#F0F2F4] dark:hover:bg-[#242A33]"
              >
                Back to deck
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, idx) => {
            const Icon = ICON_MAP[category.iconName] || Sparkles;
            const isSelected = activeTag === category.tag;
            const count = computedCounts[category.tag] ?? 0;
            const isFeatured = idx === 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.tag)}
                className={cn(
                  "group relative flex min-h-[188px] cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] p-5 text-left text-white shadow-[0_10px_28px_rgba(33,38,46,0.14)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(33,38,46,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FD267A] focus-visible:ring-offset-2 active:scale-[0.985] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]",
                  `bg-gradient-to-br ${category.gradient}`,
                  isFeatured && "sm:col-span-2 lg:col-span-2 min-h-[208px]",
                  isSelected && "ring-[3px] ring-white shadow-[0_0_0_5px_rgba(253,38,122,0.55)]"
                )}
              >
                {/* Decorative translucent circles for depth */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 transition-transform duration-300 ease-out group-hover:scale-110"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 right-12 h-28 w-28 rounded-full bg-black/10"
                />
                {workMode && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/15 backdrop-blur-[2px]"
                  />
                )}

                <div className="relative z-10 flex w-full items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white/20 backdrop-blur-sm">
                    <Icon className="h-6 w-6 text-white" strokeWidth={2.2} />
                  </div>

                  {isSelected ? (
                    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white px-2.5 text-[12px] font-bold text-[#21262E]">
                      <Check className="h-3.5 w-3.5 text-[#FD267A]" strokeWidth={3} />
                      Active
                    </span>
                  ) : (
                    <span className="text-[13px] font-semibold tabular-nums text-white/90">
                      {count} nearby
                    </span>
                  )}
                </div>

                <div className="relative z-10 mt-8 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h3
                      className={cn(
                        "font-extrabold leading-tight tracking-[-0.02em] text-white",
                        isFeatured ? "text-[26px]" : "text-[21px]"
                      )}
                    >
                      {category.title}
                    </h3>
                    <p className="mt-1 text-[14px] text-white/90">
                      {category.subtitle}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:bg-white/30">
                    <ArrowRight className="h-4.5 w-4.5" strokeWidth={2.4} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
