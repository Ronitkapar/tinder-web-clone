"use client";

import { Heart, Sparkles, Star } from "lucide-react";
import type { Match, Profile } from "@/types";
import { cn, getPrimaryPhotoUrl } from "@/lib/utils";

interface MatchesGridProps {
  matches: Match[];
  likesYou: Profile[];
  activeMatchId: string | null;
  likesActive: boolean;
  workMode: boolean;
  onSelectLikes: () => void;
  onSelectMatch: (matchId: string) => void;
}

export function MatchesGrid({
  matches,
  likesYou,
  activeMatchId,
  likesActive,
  workMode,
  onSelectLikes,
  onSelectMatch,
}: MatchesGridProps) {
  const likesCount = likesYou.length;
  const topLikerPhoto = likesYou[0] ? getPrimaryPhotoUrl(likesYou[0]) : null;

  // Show unmessaged matches first, then any remaining recent matches so the grid always feels vibrant
  const unmessaged = matches.filter((m) => !m.last_message);
  const messaged = matches.filter((m) => !!m.last_message);
  const displayMatches = unmessaged.length > 0 ? [...unmessaged, ...messaged] : matches;

  return (
    <div className="p-3.5">
      <div className="grid grid-cols-3 gap-2.5">
        {/* Gold-bordered blurred Likes You teaser tile */}
        <button
          type="button"
          onClick={onSelectLikes}
          aria-label={`View ${likesCount} likes`}
          className={cn(
            "group relative aspect-[3/4] rounded-[8px] overflow-hidden border-[3px] border-[#E6B800] bg-subtle text-left transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer",
            likesActive && "ring-2 ring-tinder-pink ring-offset-2 ring-offset-sidebar"
          )}
        >
          {topLikerPhoto ? (
            <img
              src={topLikerPhoto}
              alt="Likes you preview"
              data-profile-photo="true"
              className="w-full h-full object-cover scale-110 blur-[9px] brightness-90"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#F5C518]/40 via-[#FF6036]/25 to-[#FD267A]/35" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

          {/* Gold count badge */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F7D774] via-[#E6B800] to-[#C89600] text-white shadow-[0_4px_14px_rgba(230,184,0,0.5)] flex items-center justify-center">
              <span className="text-[15px] font-extrabold tabular-nums">
                {likesCount}
              </span>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-2 flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-[#F5C518] fill-[#F5C518] shrink-0" />
            <span className="text-[12px] font-bold text-white truncate drop-shadow-sm">
              {likesCount === 1 ? "1 Like" : `${likesCount} Likes`}
            </span>
          </div>
        </button>

        {/* Match portrait tiles */}
        {displayMatches.map((match) => {
          const profile = match.other_profile;
          const photoUrl = getPrimaryPhotoUrl(profile);
          const firstName = profile.display_name.split(" ")[0];
          const isNew = !match.last_message;
          const isSuperLike = match.matched_by_action === "superlike";
          const isSelected = activeMatchId === match.id;

          return (
            <button
              key={match.id}
              type="button"
              onClick={() => onSelectMatch(match.id)}
              aria-label={`Open chat with ${profile.display_name}`}
              className={cn(
                "group relative aspect-[3/4] rounded-[8px] overflow-hidden bg-subtle text-left transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer",
                isSelected && "ring-2 ring-tinder-pink ring-offset-2 ring-offset-sidebar"
              )}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={profile.display_name}
                  data-profile-photo="true"
                  className={cn(
                    "w-full h-full object-cover transition-transform duration-200 group-hover:scale-105",
                    workMode && "blur-[18px] grayscale"
                  )}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-tinder-gradient text-white text-xl font-bold">
                  {firstName.charAt(0)}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

              {/* Super like corner star */}
              {isSuperLike && (
                <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-superlike text-white flex items-center justify-center shadow-sm">
                  <Star className="w-3 h-3 fill-white" />
                </div>
              )}

              {/* New unmessaged coral dot */}
              {isNew && (
                <span
                  className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-tinder-pink ring-2 ring-white"
                  aria-label="New match"
                />
              )}

              <div className="absolute inset-x-0 bottom-0 p-2">
                <p className="text-[13px] font-bold text-white truncate drop-shadow-sm">
                  {firstName}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {displayMatches.length === 0 && (
        <div className="mt-8 px-4 text-center">
          <div className="w-12 h-12 rounded-full bg-subtle mx-auto mb-3 flex items-center justify-center text-tinder-pink">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-[15px] font-bold text-ink">Start matching</p>
          <p className="text-[13px] text-ink-muted mt-1 leading-relaxed">
            Matches will appear here once you start swiping right on profiles you like.
          </p>
        </div>
      )}
    </div>
  );
}
