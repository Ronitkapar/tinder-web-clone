"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  BadgeCheck,
  Briefcase,
  GraduationCap,
  MapPin,
  Ruler,
  Sparkles,
  Wine,
  Cigarette,
  Dumbbell,
  Music,
  Play,
  Pause,
  Share2,
  Flag,
  Check,
  Heart,
} from "lucide-react";
import type { Profile } from "@/types";
import {
  cn,
  computeSharedInterests,
  formatHeightCm,
  formatRelativeTime,
} from "@/lib/utils";
import { PhotoCarousel } from "./PhotoCarousel";

export interface ExpandedProfileProps {
  profile: Profile;
  currentUser?: Profile | null;
  photoIndex: number;
  onPhotoIndexChange: (index: number) => void;
  onClose: () => void;
  onReport?: (profile: Profile, reason: string) => Promise<void> | void;
  onNotify?: (message: string, variant?: "info" | "success" | "boost") => void;
  workMode?: boolean;
  className?: string;
}

const REPORT_REASONS = [
  "Fake profile",
  "Inappropriate photos or bio",
  "Harassment or spam",
  "Underage user",
  "Something else",
];

export function ExpandedProfile({
  profile,
  currentUser,
  photoIndex,
  onPhotoIndexChange,
  onClose,
  onReport,
  onNotify,
  workMode = false,
  className,
}: ExpandedProfileProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPlayingAnthem, setIsPlayingAnthem] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const sharedInterests = useMemo(() => {
    if (profile.shared_interests?.length) return profile.shared_interests;
    return computeSharedInterests(currentUser?.interests, profile.interests);
  }, [currentUser?.interests, profile.interests, profile.shared_interests]);

  const sharedLookup = useMemo(
    () => new Set(sharedInterests.map((item) => item.toLowerCase())),
    [sharedInterests]
  );

  const milesLabel = useMemo(() => {
    if (profile.distance_km && profile.distance_km > 0) {
      const miles = Math.max(1, Math.round(profile.distance_km * 0.621371));
      return `${miles} ${miles === 1 ? "mile" : "miles"} away`;
    }
    return profile.city || "Nearby";
  }, [profile.city, profile.distance_km]);

  const basics = useMemo(() => {
    const items: Array<{ icon: React.ReactNode; label: string }> = [];
    if (profile.job_title) {
      items.push({
        icon: <Briefcase className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: profile.company
          ? `${profile.job_title} at ${profile.company}`
          : profile.job_title,
      });
    }
    if (profile.school) {
      items.push({
        icon: <GraduationCap className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: profile.school,
      });
    }
    if (profile.city) {
      items.push({
        icon: <MapPin className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: `Lives in ${profile.city}`,
      });
    }
    const heightLabel = formatHeightCm(profile.height_cm);
    if (heightLabel) {
      items.push({
        icon: <Ruler className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: heightLabel,
      });
    }
    if (profile.zodiac) {
      items.push({
        icon: <Sparkles className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: profile.zodiac,
      });
    }
    if (profile.drinking) {
      items.push({
        icon: <Wine className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: profile.drinking,
      });
    }
    if (profile.smoking) {
      items.push({
        icon: <Cigarette className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: profile.smoking,
      });
    }
    if (profile.workout) {
      items.push({
        icon: <Dumbbell className="h-4 w-4 text-[#656E7B] dark:text-[#9BA3B0]" />,
        label: `Works out: ${profile.workout}`,
      });
    }
    return items;
  }, [profile]);

  const handleShare = async () => {
    const shareText = `${profile.display_name}, ${profile.age} · ${profile.city || "Tinder"}`;
    try {
      await navigator.clipboard?.writeText(shareText);
      setCopiedShare(true);
      onNotify?.(`Copied ${profile.display_name}'s profile link`, "success");
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      onNotify?.(`Share ready: ${shareText}`, "info");
    }
  };

  const handleReportReason = async (reason: string) => {
    if (reportSubmitting) return;
    setReportSubmitting(true);
    try {
      await onReport?.(profile, reason);
      setReportOpen(false);
      onNotify?.(`Reported ${profile.display_name} (${reason})`, "info");
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative flex h-full w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-[#E8EBEE] bg-white shadow-[0_18px_48px_rgba(33,38,46,0.16)] dark:border-[#252B34] dark:bg-[#171B21] dark:shadow-[0_18px_52px_rgba(0,0,0,0.6)]",
        className
      )}
    >
      <div className="flex-1 overflow-y-auto pb-8">
        {/* Top Photo Carousel */}
        <div className="relative h-[420px] w-full shrink-0 sm:h-[460px]">
          <PhotoCarousel
            photos={profile.photos}
            alt={profile.display_name}
            activeIndex={photoIndex}
            onIndexChange={onPhotoIndexChange}
            workMode={workMode}
            roundedClassName="rounded-none"
          />

          {/* Floating Collapse Button overlapping bottom edge */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close full profile"
            title="Close profile (Down Arrow or Esc)"
            className="absolute -bottom-6 right-5 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] text-white shadow-[0_8px_22px_rgba(253,38,122,0.42)] transition-[transform,opacity] duration-150 ease-out hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FD267A] focus-visible:ring-offset-2"
          >
            <ArrowDown className="h-5 w-5" strokeWidth={2.8} />
          </button>
        </div>

        {/* Identity Header */}
        <div className="border-b border-[#E8EBEE] px-5 pb-4 pt-5 dark:border-[#252B34]">
          <div className="flex items-baseline gap-2 pr-12">
            <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-[#21262E] dark:text-[#F0F2F4]">
              {profile.display_name}
            </h2>
            <span className="text-[24px] font-normal tabular-nums text-[#4E5663] dark:text-[#B3BAC5]">
              {profile.age}
            </span>
            {profile.verified && (
              <BadgeCheck
                aria-label="Verified profile"
                className="h-5 w-5 shrink-0 text-[#21B8FF]"
                fill="#21B8FF"
                stroke="#FFFFFF"
              />
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#5C6573] dark:text-[#9BA3B0]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#21D07C]" />
              Active {formatRelativeTime(profile.last_active_at)}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <MapPin className="h-3.5 w-3.5" />
              {milesLabel}
            </span>
          </div>
        </div>

        {/* Looking For highlight */}
        {profile.looking_for && (
          <div className="mx-5 mt-4 flex items-center gap-3 rounded-[12px] border border-[#FD267A]/20 bg-[#FD267A]/[0.06] px-4 py-3 dark:border-[#FD267A]/30 dark:bg-[#FD267A]/[0.12]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FD267A]/15 text-[#FD267A]">
              <Heart className="h-4.5 w-4.5" fill="currentColor" />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#5C6573] dark:text-[#9BA3B0]">
                Looking for
              </p>
              <p className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
                {profile.looking_for}
              </p>
            </div>
          </div>
        )}

        {/* About Me */}
        {profile.bio && (
          <section className="border-b border-[#E8EBEE] px-5 py-4 dark:border-[#252B34]">
            <h3 className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
              About me
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#4E5663] dark:text-[#C4CBD6]">
              {profile.bio}
            </p>
          </section>
        )}

        {/* Essentials & Lifestyle */}
        {basics.length > 0 && (
          <section className="border-b border-[#E8EBEE] px-5 py-4 dark:border-[#252B34]">
            <h3 className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
              Basics and lifestyle
            </h3>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {basics.map((item, idx) => (
                <li
                  key={`${item.label}-${idx}`}
                  className="flex items-center gap-2 text-[13px] text-[#3C434E] dark:text-[#C9D0DA]"
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Prompts */}
        {profile.prompts && profile.prompts.length > 0 && (
          <section className="border-b border-[#E8EBEE] px-5 py-4 dark:border-[#252B34]">
            <h3 className="mb-2.5 text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
              Prompts
            </h3>
            <div className="flex flex-col gap-2.5">
              {profile.prompts.map((prompt, idx) => (
                <div
                  key={`${prompt.question}-${idx}`}
                  className="rounded-[12px] bg-[#F4F6F8] px-4 py-3 dark:bg-[#21262E]"
                >
                  <p className="text-[12px] font-semibold text-[#5C6573] dark:text-[#9BA3B0]">
                    {prompt.question}
                  </p>
                  <p className="mt-1 text-[15px] font-bold leading-snug text-[#21262E] dark:text-[#F0F2F4]">
                    {prompt.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Spotify Anthem Card */}
        {profile.anthem_title && (
          <section className="border-b border-[#E8EBEE] px-5 py-4 dark:border-[#252B34]">
            <h3 className="mb-2.5 flex items-center gap-1.5 text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
              <Music className="h-4 w-4 text-[#1DB954]" />
              Anthem
            </h3>
            <div className="flex items-center gap-3 rounded-[12px] border border-[#E8EBEE] bg-[#F7F8FA] p-2.5 dark:border-[#2A303A] dark:bg-[#21262E]">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[8px] bg-gradient-to-br from-[#1DB954] to-[#191414]">
                {profile.anthem_cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.anthem_cover_url}
                    alt={profile.anthem_title}
                    className={cn("h-full w-full object-cover", workMode && "blur-sm")}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white">
                    <Music className="h-5 w-5" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
                  {profile.anthem_title}
                </p>
                <p className="truncate text-[12px] text-[#5C6573] dark:text-[#9BA3B0]">
                  {profile.anthem_artist || "Artist"}
                </p>
              </div>

              {isPlayingAnthem && (
                <div
                  aria-hidden="true"
                  className="mr-1 flex h-4 items-end gap-[2px]"
                >
                  {[0.5, 1, 0.7].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={
                        prefersReducedMotion
                          ? { height: "70%" }
                          : { height: ["35%", "100%", "40%"] }
                      }
                      transition={{
                        duration: 0.7 + i * 0.15,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-[3px] rounded-full bg-[#1DB954]"
                      style={{ height: `${h * 100}%` }}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsPlayingAnthem((prev) => !prev)}
                aria-label={isPlayingAnthem ? "Pause anthem preview" : "Play anthem preview"}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1DB954] text-white transition-transform duration-150 hover:scale-105 active:scale-95"
              >
                {isPlayingAnthem ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
                )}
              </button>
            </div>
          </section>
        )}

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <section className="border-b border-[#E8EBEE] px-5 py-4 dark:border-[#252B34]">
            <div className="mb-2.5 flex items-baseline justify-between">
              <h3 className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
                Interests
              </h3>
              {sharedInterests.length > 0 && (
                <span className="text-[12px] font-semibold text-[#FD267A] tabular-nums">
                  {sharedInterests.length} in common
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => {
                const isShared = sharedLookup.has(interest.toLowerCase());
                return (
                  <span
                    key={interest}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[13px] font-medium",
                      isShared
                        ? "border-[#FD267A]/45 bg-[#FD267A]/12 text-[#D81B60] dark:border-[#FD267A]/55 dark:bg-[#FD267A]/20 dark:text-[#FF78A5]"
                        : "border-[#DCE1E7] bg-[#F4F6F8] text-[#3C434E] dark:border-[#2D3440] dark:bg-[#21262E] dark:text-[#C9D0DA]"
                    )}
                  >
                    {interest}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* Share & Report inline actions */}
        <div className="flex flex-col gap-2 px-5 pt-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DCE1E7] bg-white text-[13px] font-semibold text-[#3C434E] transition-[background-color,border-color] duration-150 hover:bg-[#F4F6F8] dark:border-[#2D3440] dark:bg-[#21262E] dark:text-[#E1E6EE] dark:hover:bg-[#2A313C]"
            >
              {copiedShare ? (
                <>
                  <Check className="h-4 w-4 text-[#21D07C]" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  Share
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setReportOpen((prev) => !prev)}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DCE1E7] bg-white text-[13px] font-semibold text-[#5C6573] transition-[background-color,border-color,color] duration-150 hover:border-[#FF4458]/40 hover:bg-[#FFF1F3] hover:text-[#D92D42] dark:border-[#2D3440] dark:bg-[#21262E] dark:text-[#9BA3B0] dark:hover:bg-[#2C181C] dark:hover:text-[#FF6B7B]"
            >
              <Flag className="h-4 w-4" />
              Report
            </button>
          </div>

          {reportOpen && (
            <div className="mt-1 rounded-[12px] border border-[#E8EBEE] bg-[#F7F8FA] p-3 dark:border-[#2A303A] dark:bg-[#21262E]">
              <p className="mb-2 text-[13px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
                Select a reason to report {profile.display_name}
              </p>
              <div className="flex flex-col gap-1">
                {REPORT_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    disabled={reportSubmitting}
                    onClick={() => handleReportReason(reason)}
                    className="flex h-9 w-full cursor-pointer items-center rounded-[8px] px-3 text-left text-[13px] text-[#3C434E] transition-colors duration-150 hover:bg-white hover:text-[#D92D42] disabled:opacity-50 dark:text-[#C9D0DA] dark:hover:bg-[#2C181C] dark:hover:text-[#FF6B7B]"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
