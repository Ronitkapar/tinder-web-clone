"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flag,
  GraduationCap,
  Heart,
  Home,
  MapPin,
  Music,
  Pause,
  Play,
  Ruler,
  Sparkles,
  UserMinus,
  Wine,
  X,
  Cigarette,
} from "lucide-react";
import type { Profile } from "@/types";
import {
  cn,
  computeSharedInterests,
  formatHeightCm,
} from "@/lib/utils";

export interface RightProfilePanelProps {
  profile: Profile;
  currentUser: Profile;
  workMode?: boolean;
  onClose?: () => void;
  onUnmatch: () => void;
  onReport: () => void;
}

function isRecentlyActive(lastActiveAt?: string | null): boolean {
  if (!lastActiveAt) return false;
  const diffMs = Date.now() - new Date(lastActiveAt).getTime();
  return diffMs >= 0 && diffMs < 24 * 60 * 60 * 1000;
}

export function RightProfilePanel({
  profile,
  currentUser,
  workMode = false,
  onClose,
  onUnmatch,
  onReport,
}: RightProfilePanelProps) {
  const photos = useMemo(() => {
    const sorted = [...(profile.photos ?? [])].sort(
      (a, b) => a.position - b.position
    );
    return sorted;
  }, [profile.photos]);

  const [photoIndex, setPhotoIndex] = useState(0);
  const [anthemPlaying, setAnthemPlaying] = useState(false);

  const safeIndex = photos.length > 0 ? photoIndex % photos.length : 0;
  const currentPhoto = photos[safeIndex]?.url ?? null;

  const sharedInterests = useMemo(() => {
    if (profile.shared_interests && profile.shared_interests.length > 0) {
      return new Set(
        profile.shared_interests.map((item) => item.trim().toLowerCase())
      );
    }
    return new Set(
      computeSharedInterests(currentUser.interests, profile.interests).map(
        (item) => item.trim().toLowerCase()
      )
    );
  }, [profile.shared_interests, profile.interests, currentUser.interests]);

  const recentlyActive = isRecentlyActive(profile.last_active_at);
  const formattedHeight = formatHeightCm(profile.height_cm);

  const lifestyleItems = [
    formattedHeight ? { icon: Ruler, label: formattedHeight } : null,
    profile.zodiac ? { icon: Sparkles, label: profile.zodiac } : null,
    profile.drinking ? { icon: Wine, label: profile.drinking } : null,
    profile.smoking ? { icon: Cigarette, label: profile.smoking } : null,
    profile.workout ? { icon: Dumbbell, label: profile.workout } : null,
  ].filter(Boolean) as { icon: typeof Ruler; label: string }[];

  const goPrev = () => {
    if (photos.length <= 1) return;
    setPhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const goNext = () => {
    if (photos.length <= 1) return;
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <aside
      aria-label={`${profile.display_name}'s profile`}
      className="flex h-full w-full flex-col bg-white dark:bg-[#000000]"
    >
      {/* Mobile/tablet drawer close header */}
      {onClose && (
        <div className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#E8EBEE] px-4 dark:border-[#21262E]">
          <span className="text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
            Profile preview
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile preview"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Scrollable profile content */}
      <div className="flex-1 overflow-y-auto">
        {/* Photo carousel */}
        <div className="group relative aspect-[3/4] w-full overflow-hidden bg-[#F0F2F4] dark:bg-[#111418]">
          {currentPhoto ? (
            <img
              src={currentPhoto}
              alt={`${profile.display_name} photo ${safeIndex + 1}`}
              className={cn(
                "h-full w-full object-cover transition-transform duration-300 motion-reduce:transition-none",
                workMode && "scale-110 blur-xl saturate-50"
              )}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-5xl font-bold text-[#656E7B] dark:text-[#939BA7]">
              {profile.display_name.slice(0, 1).toUpperCase()}
            </div>
          )}

          {/* Subtle top & bottom gradient scrims for legibility */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />

          {/* Segmented progress bar */}
          {photos.length > 1 && (
            <div className="absolute inset-x-2.5 top-2.5 flex gap-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  aria-label={`View photo ${idx + 1}`}
                  onClick={() => setPhotoIndex(idx)}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors duration-150",
                    idx === safeIndex ? "bg-white" : "bg-white/40 hover:bg-white/65"
                  )}
                />
              ))}
            </div>
          )}

          {/* Invisible tap zones + hover arrows */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute inset-y-8 left-0 flex w-1/3 items-center justify-start pl-2 focus:outline-none"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 motion-reduce:transition-none">
                  <ChevronLeft className="h-5 w-5" />
                </span>
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute inset-y-8 right-0 flex w-1/3 items-center justify-end pr-2 focus:outline-none"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 motion-reduce:transition-none">
                  <ChevronRight className="h-5 w-5" />
                </span>
              </button>
            </>
          )}
        </div>

        {/* Identity & metadata */}
        <div className="divide-y divide-[#E8EBEE] dark:divide-[#21262E]">
          <section className="px-5 py-4">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[24px] font-extrabold tracking-tight text-[#21262E] dark:text-[#F0F2F4]">
                {profile.display_name}
              </h3>
              <span className="shrink-0 text-[22px] font-normal tabular-nums text-[#21262E] dark:text-[#F0F2F4]">
                {profile.age}
              </span>
              {profile.verified && (
                <BadgeCheck
                  className="h-5 w-5 shrink-0 fill-[#1D9BF0] text-white dark:text-[#000000]"
                  aria-label="Verified profile"
                />
              )}
            </div>

            {recentlyActive && (
              <div className="mt-1.5 flex items-center gap-2 text-[13px] font-medium text-[#21262E] dark:text-[#F0F2F4]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#21D07C]" />
                <span>Recently active</span>
              </div>
            )}

            <div className="mt-3 space-y-2 text-[14px] text-[#656E7B] dark:text-[#939BA7]">
              {(profile.job_title || profile.company) && (
                <div className="flex items-start gap-2.5">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {profile.job_title}
                    {profile.job_title && profile.company ? " at " : ""}
                    {profile.company}
                  </span>
                </div>
              )}

              {profile.school && (
                <div className="flex items-start gap-2.5">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{profile.school}</span>
                </div>
              )}

              {profile.city && (
                <div className="flex items-start gap-2.5">
                  <Home className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Lives in {profile.city}</span>
                </div>
              )}

              {profile.distance_km != null && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="tabular-nums">
                    {profile.distance_km} km away
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Bio */}
          {profile.bio && (
            <section className="px-5 py-4">
              <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#21262E] dark:text-[#F0F2F4]">
                {profile.bio}
              </p>
            </section>
          )}

          {/* Looking for */}
          {profile.looking_for && (
            <section className="px-5 py-4">
              <p className="mb-2 text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
                Looking for
              </p>
              <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8F9FA] px-3.5 py-2.5 dark:bg-[#111418]">
                <Heart className="h-4 w-4 shrink-0 fill-[#FD267A] text-[#FD267A]" />
                <span className="text-[14px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
                  {profile.looking_for}
                </span>
              </div>
            </section>
          )}

          {/* Prompts */}
          {profile.prompts && profile.prompts.length > 0 && (
            <section className="space-y-3 px-5 py-4">
              {profile.prompts.map((prompt, idx) => (
                <div
                  key={`${prompt.question}-${idx}`}
                  className="rounded-2xl bg-[#F8F9FA] p-4 dark:bg-[#111418]"
                >
                  <p className="text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
                    {prompt.question}
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium leading-snug text-[#21262E] dark:text-[#F0F2F4]">
                    {prompt.answer}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Spotify-style Anthem */}
          {profile.anthem_title && (
            <section className="px-5 py-4">
              <p className="mb-2.5 text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
                My Anthem
              </p>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F8F9FA] p-3 dark:bg-[#111418]">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#1DB954]/15">
                  {profile.anthem_cover_url ? (
                    <img
                      src={profile.anthem_cover_url}
                      alt={profile.anthem_title}
                      className={cn(
                        "h-full w-full object-cover",
                        workMode && "blur-md saturate-50"
                      )}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#1DB954]">
                      <Music className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
                    {profile.anthem_title}
                  </p>
                  <p className="truncate text-[13px] text-[#656E7B] dark:text-[#939BA7]">
                    {profile.anthem_artist || "Artist"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAnthemPlaying((prev) => !prev)}
                  aria-label={
                    anthemPlaying ? "Pause anthem preview" : "Play anthem preview"
                  }
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-white transition-transform duration-150 hover:scale-105 active:scale-95 motion-reduce:transition-none"
                >
                  {anthemPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>
              </div>
              {anthemPlaying && (
                <p className="mt-2 text-[13px] text-[#656E7B] dark:text-[#939BA7]">
                  Playing preview visual for {profile.anthem_title}
                </p>
              )}
            </section>
          )}

          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <section className="px-5 py-4">
              <p className="mb-2.5 text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
                Interests
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => {
                  const isShared = sharedInterests.has(
                    interest.trim().toLowerCase()
                  );
                  return (
                    <span
                      key={interest}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[13px] font-medium",
                        isShared
                          ? "border-[#FD267A]/40 bg-[#FD267A]/10 text-[#B8144E] dark:border-[#FD267A]/50 dark:bg-[#FD267A]/20 dark:text-[#FF85B0]"
                          : "border-[#E8EBEE] bg-white text-[#21262E] dark:border-[#2A3038] dark:bg-[#111418] dark:text-[#F0F2F4]"
                      )}
                    >
                      {interest}
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          {/* Lifestyle basics */}
          {lifestyleItems.length > 0 && (
            <section className="px-5 py-4">
              <p className="mb-2.5 text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
                Basics &amp; lifestyle
              </p>
              <div className="flex flex-wrap gap-2">
                {lifestyleItems.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EBEE] bg-[#F8F9FA] px-3 py-1 text-[13px] font-medium text-[#21262E] dark:border-[#2A3038] dark:bg-[#111418] dark:text-[#F0F2F4]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#656E7B] dark:text-[#939BA7]" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Fixed bottom actions matching Tinder Web right rail */}
      <div className="grid shrink-0 grid-cols-2 divide-x divide-[#E8EBEE] border-t border-[#E8EBEE] bg-white dark:divide-[#21262E] dark:border-[#21262E] dark:bg-[#000000]">
        <button
          type="button"
          onClick={onUnmatch}
          className="flex h-12 items-center justify-center gap-1.5 text-[13px] font-bold tracking-wide text-[#656E7B] transition-colors duration-150 hover:bg-[#FF4458]/10 hover:text-[#D92D46] dark:text-[#939BA7] dark:hover:bg-[#FF4458]/15 dark:hover:text-[#FF6B7B]"
        >
          <UserMinus className="h-4 w-4" />
          <span>UNMATCH</span>
        </button>
        <button
          type="button"
          onClick={onReport}
          className="flex h-12 items-center justify-center gap-1.5 text-[13px] font-bold tracking-wide text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] hover:text-[#21262E] dark:text-[#939BA7] dark:hover:bg-[#1A1E24] dark:hover:text-[#F0F2F4]"
        >
          <Flag className="h-4 w-4" />
          <span>REPORT</span>
        </button>
      </div>
    </aside>
  );
}
