"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Heart,
  Star,
  X,
  Eye,
  EyeOff,
  Flame,
  MapPin,
} from "lucide-react";
import type { Profile } from "@/types";
import { cn, getPrimaryPhotoUrl } from "@/lib/utils";
import { ExpandedProfile } from "@/components/discovery/ExpandedProfile";

export interface LikesYouViewProps {
  profiles: Profile[];
  loading?: boolean;
  workMode?: boolean;
  onLikeBack?: (
    profile: Profile,
    action?: "like" | "superlike"
  ) => Promise<void> | void;
  onLike?: (profile: Profile) => Promise<void> | void;
  onSuperLike?: (profile: Profile) => Promise<void> | void;
  onPass?: (profile: Profile) => Promise<void> | void;
  onNope?: (profile: Profile) => Promise<void> | void;
  onSelectProfile?: (profile: Profile) => void;
  onGoToDiscovery?: () => void;
  onBack?: () => void;
}

export function LikesYouView({
  profiles,
  loading = false,
  workMode = false,
  onLikeBack,
  onLike,
  onSuperLike,
  onPass,
  onNope,
  onSelectProfile,
  onGoToDiscovery,
  onBack,
}: LikesYouViewProps) {
  const [blurPreview, setBlurPreview] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [previewProfile, setPreviewProfile] = useState<Profile | null>(null);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0);

  const isBlurred = blurPreview || workMode;
  const handleBack = onGoToDiscovery ?? onBack;

  const handleAction = async (
    profile: Profile,
    action: "like" | "nope" | "superlike"
  ) => {
    if (pendingId) return;
    setPendingId(profile.id);
    try {
      if (action === "nope") {
        await (onNope ?? onPass)?.(profile);
      } else if (action === "superlike") {
        if (onSuperLike) {
          await onSuperLike(profile);
        } else {
          await onLikeBack?.(profile, "superlike");
        }
      } else {
        if (onLike) {
          await onLike(profile);
        } else {
          await onLikeBack?.(profile, "like");
        }
      }
      if (previewProfile?.id === profile.id) {
        setPreviewProfile(null);
      }
    } finally {
      setPendingId(null);
    }
  };

  const openProfile = (profile: Profile) => {
    if (onSelectProfile) {
      onSelectProfile(profile);
    }
    setPreviewProfile(profile);
    setPreviewPhotoIndex(0);
  };

  return (
    <div className="relative h-full w-full overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1040px]">
        {/* Gold Reveal Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EBEE] pb-5 dark:border-[#252B34]">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[28px] font-extrabold tracking-[-0.025em] text-[#21262E] dark:text-[#F0F2F4]">
                Likes You
              </h2>
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#F5C518] px-2 text-[13px] font-extrabold tabular-nums text-[#21262E]">
                {profiles.length}
              </span>
            </div>
            <p className="mt-1 text-[14px] text-[#5C6573] dark:text-[#9BA3B0]">
              Gold reveal is on. Like someone back to match right away.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setBlurPreview((prev) => !prev)}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#DCE1E7] bg-white px-4 text-[13px] font-semibold text-[#21262E] transition-[background-color,border-color] duration-150 hover:bg-[#F4F6F8] dark:border-[#2A303A] dark:bg-[#1A1E24] dark:text-[#F0F2F4] dark:hover:bg-[#242A33]"
          >
            {blurPreview ? (
              <>
                <Eye className="h-4 w-4 text-[#D9A700]" />
                Reveal photos
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 text-[#5C6573] dark:text-[#9BA3B0]" />
                Preview blur
              </>
            )}
          </button>
        </div>

        {/* Loading skeletons */}
        {loading && profiles.length === 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-[16px] bg-[#E8EBEE] dark:bg-[#21262E]"
              />
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="mx-auto mt-10 flex max-w-[420px] flex-col items-center rounded-[20px] border border-[#E8EBEE] bg-white px-7 py-10 text-center shadow-sm dark:border-[#252B34] dark:bg-[#171B21]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F5C518]/18 text-[#C99B00]">
              <Flame className="h-7 w-7" fill="currentColor" />
            </div>
            <h3 className="text-[19px] font-bold text-[#21262E] dark:text-[#F0F2F4]">
              You&apos;re all caught up
            </h3>
            <p className="mt-1.5 text-[14px] text-[#5C6573] dark:text-[#9BA3B0]">
              Keep swiping in Discovery to meet new people and earn more likes.
            </p>
            {handleBack && (
              <button
                type="button"
                onClick={handleBack}
                className="mt-6 h-11 cursor-pointer rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-6 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(253,38,122,0.28)] transition-opacity duration-150 hover:opacity-95"
              >
                Back to Discovery
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {profiles.map((profile) => {
              const photoUrl = getPrimaryPhotoUrl(profile);
              const isSuper = Boolean(profile.superliked_you);
              const isBusy = pendingId === profile.id;
              const miles =
                profile.distance_km && profile.distance_km > 0
                  ? Math.max(1, Math.round(profile.distance_km * 0.621371))
                  : null;

              return (
                <article
                  key={profile.id}
                  onClick={() => openProfile(profile)}
                  className={cn(
                    "group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[16px] bg-[#171B21] shadow-[0_10px_24px_rgba(33,38,46,0.12)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(33,38,46,0.20)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.48)]",
                    isSuper
                      ? "ring-[3px] ring-[#21B8FF]"
                      : "ring-1 ring-[#E8EBEE] dark:ring-[#2A303A]"
                  )}
                >
                  {photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt={profile.display_name}
                      className={cn(
                        "h-full w-full object-cover object-top transition-[transform,filter] duration-200 ease-out group-hover:scale-[1.03]",
                        isBlurred && "scale-105 blur-xl brightness-90"
                      )}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FD267A] to-[#FF6036] text-4xl font-extrabold text-white">
                      {profile.display_name.slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  {/* Super Like corner star */}
                  {isSuper && (
                    <div
                      title="Super Liked you"
                      className="absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#21B8FF] text-white shadow-[0_4px_14px_rgba(33,184,255,0.55)]"
                    >
                      <Star className="h-4.5 w-4.5" fill="currentColor" />
                    </div>
                  )}

                  {/* Bottom gradient scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[48%] bg-gradient-to-t from-black/88 via-black/42 to-transparent"
                  />

                  {/* Profile caption & quick actions */}
                  <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2.5 p-3 text-white">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "truncate text-[18px] font-extrabold leading-tight",
                            isBlurred && "select-none blur-[5px]"
                          )}
                        >
                          {profile.display_name}
                        </span>
                        <span className="shrink-0 text-[16px] font-normal tabular-nums text-white/90">
                          {profile.age}
                        </span>
                        {profile.verified && !isBlurred && (
                          <BadgeCheck
                            className="h-4 w-4 shrink-0 text-[#21B8FF]"
                            fill="#21B8FF"
                            stroke="#FFFFFF"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-[12px] text-white/82 tabular-nums">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {miles
                            ? `${miles} mi away`
                            : profile.city || "Nearby"}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Pass on ${profile.display_name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleAction(profile, "nope");
                        }}
                        className="flex h-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-[#FF5E70] backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-[#FF4458] hover:text-white active:scale-95 disabled:opacity-50"
                      >
                        <X className="h-4.5 w-4.5" strokeWidth={2.8} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Like ${profile.display_name} back`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleAction(profile, "like");
                        }}
                        className="flex h-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-[#21D07C] backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-[#21D07C] hover:text-white active:scale-95 disabled:opacity-50"
                      >
                        <Heart className="h-4.5 w-4.5" fill="currentColor" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightweight inline profile preview modal */}
      {previewProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setPreviewProfile(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${previewProfile.display_name}'s profile`}
        >
          <div
            className="flex h-[min(86dvh,720px)] w-full max-w-[440px] flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-h-0 flex-1">
              <ExpandedProfile
                profile={previewProfile}
                photoIndex={previewPhotoIndex}
                onPhotoIndexChange={setPreviewPhotoIndex}
                onClose={() => setPreviewProfile(null)}
                workMode={workMode}
              />
            </div>
            <div className="flex shrink-0 items-center justify-center gap-4">
              <button
                type="button"
                disabled={pendingId === previewProfile.id}
                onClick={() => void handleAction(previewProfile, "nope")}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-[#FF4458] shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95"
                aria-label={`Pass on ${previewProfile.display_name}`}
              >
                <X className="h-6 w-6" strokeWidth={2.8} />
              </button>
              <button
                type="button"
                disabled={pendingId === previewProfile.id}
                onClick={() => void handleAction(previewProfile, "superlike")}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#21B8FF] shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95"
                aria-label={`Super Like ${previewProfile.display_name}`}
              >
                <Star className="h-5 w-5" fill="currentColor" />
              </button>
              <button
                type="button"
                disabled={pendingId === previewProfile.id}
                onClick={() => void handleAction(previewProfile, "like")}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-[#21D07C] shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95"
                aria-label={`Like ${previewProfile.display_name} back`}
              >
                <Heart className="h-6 w-6" fill="currentColor" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
