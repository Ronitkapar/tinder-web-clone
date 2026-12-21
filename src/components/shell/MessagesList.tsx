"use client";

import { MessageCircle } from "lucide-react";
import type { Match } from "@/types";
import { cn, formatRelativeTime, getPrimaryPhotoUrl } from "@/lib/utils";
import { VerifiedBadge } from "./VerifiedBadge";

interface MessagesListProps {
  matches: Match[];
  currentUserId: string;
  activeMatchId: string | null;
  workMode: boolean;
  onSelectMatch: (matchId: string) => void;
}

export function MessagesList({
  matches,
  currentUserId,
  activeMatchId,
  workMode,
  onSelectMatch,
}: MessagesListProps) {
  // Show matches with messages first sorted by newest message, then new matches
  const sorted = [...matches].sort((a, b) => {
    const aTime = a.last_message?.created_at ?? a.created_at;
    const bTime = b.last_message?.created_at ?? b.created_at;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });

  if (sorted.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <div className="w-14 h-14 rounded-full bg-subtle mx-auto mb-3 flex items-center justify-center text-ink-muted">
          <MessageCircle className="w-6 h-6" />
        </div>
        <p className="text-[16px] font-bold text-ink">Say hello</p>
        <p className="text-[13px] text-ink-muted mt-1.5 leading-relaxed">
          When you match with someone, you can send messages and icebreakers here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-line/60">
      {sorted.map((match) => {
        const profile = match.other_profile;
        const photoUrl = getPrimaryPhotoUrl(profile);
        const last = match.last_message;
        const isUnread = match.unread_count > 0;
        const isActive = activeMatchId === match.id;
        const sentByMe = last?.sender_id === currentUserId;

        const previewText = last
          ? last.kind === "gif"
            ? `${sentByMe ? "You sent" : "Sent"} a sticker`
            : `${sentByMe ? "You: " : ""}${last.body}`
          : "New match! Say hi";

        const timeLabel = formatRelativeTime(
          last?.created_at ?? match.created_at
        );

        return (
          <button
            key={match.id}
            type="button"
            onClick={() => onSelectMatch(match.id)}
            className={cn(
              "w-full flex items-center gap-3.5 px-4 py-3 text-left transition-colors duration-150 cursor-pointer relative",
              isActive
                ? "bg-hover border-r-[3px] border-tinder-pink"
                : "hover:bg-hover/70"
            )}
          >
            <div className="relative w-[60px] h-[60px] rounded-full overflow-hidden bg-subtle shrink-0">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={profile.display_name}
                  data-profile-photo="true"
                  className={cn(
                    "w-full h-full object-cover",
                    workMode && "blur-[14px] grayscale"
                  )}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-tinder-gradient text-white font-bold text-lg">
                  {profile.display_name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    className={cn(
                      "text-[15px] text-ink truncate",
                      isUnread ? "font-extrabold" : "font-bold"
                    )}
                  >
                    {profile.display_name.split(" ")[0]}
                  </span>
                  {profile.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                </div>
                <span className="text-[12px] text-ink-muted tabular-nums shrink-0">
                  {timeLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p
                  className={cn(
                    "text-[13px] truncate",
                    isUnread
                      ? "font-semibold text-ink"
                      : "text-ink-muted"
                  )}
                >
                  {previewText}
                </p>

                {isUnread && (
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-tinder-pink shrink-0"
                    aria-label={`${match.unread_count} unread`}
                  />
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
