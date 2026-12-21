"use client";

import { useEffect, useMemo, useRef } from "react";
import { Check, CheckCheck, RefreshCw } from "lucide-react";
import type { Match, Message, Profile } from "@/types";
import {
  cn,
  formatMessageTime,
  formatRelativeTime,
  getPrimaryPhotoUrl,
} from "@/lib/utils";

const GROUP_GAP_MS = 30 * 60 * 1000;

export interface MessageListProps {
  match: Match;
  currentUser: Profile;
  messages: Message[];
  loading: boolean;
  error: string | null;
  workMode?: boolean;
  onRetry?: () => void;
}

export function MessageList({
  match,
  currentUser,
  messages,
  loading,
  error,
  workMode = false,
  onRetry,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hasScrolledInitialRef = useRef<boolean>(false);
  const prevMatchIdRef = useRef<string>(match.id);

  const other = match.other_profile;
  const otherAvatar = getPrimaryPhotoUrl(other);
  const showReadReceipts = currentUser.show_read_receipts !== false;

  // Reset initial-scroll tracking when switching matches
  useEffect(() => {
    if (prevMatchIdRef.current !== match.id) {
      prevMatchIdRef.current = match.id;
      hasScrolledInitialRef.current = false;
    }
  }, [match.id]);

  // Auto-scroll to bottom on initial load and when new messages arrive
  useEffect(() => {
    if (loading) return;
    const container = scrollRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const behavior: ScrollBehavior =
      !hasScrolledInitialRef.current || prefersReduced ? "auto" : "smooth";

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
    hasScrolledInitialRef.current = true;
  }, [loading, messages.length, match.id]);

  const lastSentIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].sender_id === currentUser.id) return i;
    }
    return -1;
  }, [messages, currentUser.id]);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col justify-end gap-3 overflow-y-auto px-5 py-6">
        <div className="h-10 w-44 animate-pulse rounded-[20px] rounded-bl-[6px] bg-[#F0F2F4] motion-reduce:animate-none dark:bg-[#21262E]" />
        <div className="ml-auto h-10 w-52 animate-pulse rounded-[20px] rounded-br-[6px] bg-[#106BFF]/20 motion-reduce:animate-none dark:bg-[#106BFF]/25" />
        <div className="h-14 w-64 animate-pulse rounded-[20px] rounded-bl-[6px] bg-[#F0F2F4] motion-reduce:animate-none dark:bg-[#21262E]" />
        <div className="ml-auto h-10 w-36 animate-pulse rounded-[20px] rounded-br-[6px] bg-[#106BFF]/20 motion-reduce:animate-none dark:bg-[#106BFF]/25" />
      </div>
    );
  }

  if (error && messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="text-[15px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
          Couldn&apos;t load messages
        </p>
        <p className="mt-1.5 max-w-sm text-[14px] text-[#656E7B] dark:text-[#939BA7]">
          {error}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D4D8DE] px-5 py-2 text-[14px] font-semibold text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] dark:border-[#2C323B] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try again</span>
          </button>
        )}
      </div>
    );
  }

  if (messages.length === 0) {
    const relative = formatRelativeTime(match.created_at);
    return (
      <div
        ref={scrollRef}
        className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center"
      >
        <p className="text-[15px] font-semibold text-[#21262E] dark:text-[#F0F2F4]">
          You matched with{" "}
          <span className="font-bold">{other.display_name}</span>
        </p>
        {relative && (
          <p className="mt-1 text-[13px] tabular-nums text-[#656E7B] dark:text-[#939BA7]">
            {relative === "Just now" ? "Just now" : `${relative} ago`}
          </p>
        )}

        <div className="my-6 h-36 w-36 overflow-hidden rounded-full bg-[#F0F2F4] p-1 shadow-[0_12px_36px_rgba(253,38,122,0.18)] ring-2 ring-[#FD267A]/35 dark:bg-[#1A1E24]">
          <div className="h-full w-full overflow-hidden rounded-full">
            {otherAvatar ? (
              <img
                src={otherAvatar}
                alt={other.display_name}
                className={cn(
                  "h-full w-full object-cover",
                  workMode && "scale-110 blur-lg saturate-50"
                )}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#656E7B] dark:text-[#939BA7]">
                {other.display_name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        <p className="max-w-xs text-[14px] leading-relaxed text-[#656E7B] dark:text-[#939BA7]">
          Send a message to break the ice, or pick a quick starter below.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6"
      role="log"
      aria-live="polite"
      aria-label={`Messages with ${other.display_name}`}
    >
      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-[#FF4458]/10 px-4 py-2.5 text-[13px] font-medium text-[#C82339] dark:bg-[#FF4458]/20 dark:text-[#FF8593]">
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-col">
        {messages.map((msg, index) => {
          const isSent = msg.sender_id === currentUser.id;
          const prev = index > 0 ? messages[index - 1] : null;
          const next = index < messages.length - 1 ? messages[index + 1] : null;

          const msgTime = new Date(msg.created_at).getTime();
          const prevTime = prev ? new Date(prev.created_at).getTime() : 0;
          const nextTime = next ? new Date(next.created_at).getTime() : 0;

          const showTimeDivider = !prev || msgTime - prevTime > GROUP_GAP_MS;
          const isFirstInGroup =
            showTimeDivider || !prev || prev.sender_id !== msg.sender_id;
          const isLastInGroup =
            !next ||
            next.sender_id !== msg.sender_id ||
            nextTime - msgTime > GROUP_GAP_MS;

          const isSticker = msg.kind === "gif" && Boolean(msg.media_url);
          const isLatestSent = isSent && index === lastSentIndex;
          const isOptimistic = msg.id.startsWith("optimistic-");

          return (
            <div key={msg.id} className="flex flex-col">
              {showTimeDivider && (
                <div className="my-4 flex justify-center">
                  <span className="text-[13px] font-medium tabular-nums text-[#656E7B] dark:text-[#939BA7]">
                    {formatMessageTime(msg.created_at)}
                  </span>
                </div>
              )}

              <div
                className={cn(
                  "flex items-end gap-2",
                  isSent ? "justify-end" : "justify-start",
                  isFirstInGroup && !showTimeDivider ? "mt-3" : "mt-1"
                )}
              >
                {!isSent && (
                  <div className="h-7 w-7 shrink-0">
                    {isLastInGroup && (
                      <div className="h-7 w-7 overflow-hidden rounded-full bg-[#F0F2F4] dark:bg-[#1A1E24]">
                        {otherAvatar ? (
                          <img
                            src={otherAvatar}
                            alt=""
                            className={cn(
                              "h-full w-full object-cover",
                              workMode && "scale-110 blur-md saturate-50"
                            )}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-[#656E7B]">
                            {other.display_name.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {isSticker ? (
                  <div
                    className={cn(
                      "max-w-[260px] overflow-hidden rounded-2xl transition-opacity duration-150",
                      isOptimistic && "opacity-75"
                    )}
                  >
                    <img
                      src={msg.media_url ?? ""}
                      alt={msg.body || "Reaction sticker"}
                      className={cn(
                        "block h-auto w-[224px] rounded-2xl object-cover",
                        workMode && "blur-md saturate-50"
                      )}
                    />
                  </div>
                ) : (
                  <div
                    className={cn(
                      "max-w-[74%] break-words px-4 py-2.5 text-[15px] leading-[1.42] transition-opacity duration-150 sm:max-w-[68%]",
                      isSent
                        ? "bg-[#106BFF] text-white"
                        : "bg-[#F0F2F4] text-[#21262E] dark:bg-[#21262E] dark:text-[#F0F2F4]",
                      isSent
                        ? cn(
                            "rounded-[20px]",
                            isLastInGroup
                              ? "rounded-br-[6px]"
                              : "rounded-br-[14px]"
                          )
                        : cn(
                            "rounded-[20px]",
                            isLastInGroup
                              ? "rounded-bl-[6px]"
                              : "rounded-bl-[14px]"
                          ),
                      isOptimistic && "opacity-75"
                    )}
                    title={formatMessageTime(msg.created_at)}
                  >
                    <p className="whitespace-pre-wrap">{msg.body}</p>
                  </div>
                )}
              </div>

              {isLatestSent && showReadReceipts && (
                <div className="mt-1 flex items-center justify-end gap-1.5 pr-1 text-[13px] tabular-nums text-[#656E7B] dark:text-[#939BA7]">
                  {msg.read_at ? (
                    <>
                      <CheckCheck className="h-3.5 w-3.5 text-[#106BFF] dark:text-[#66A3FF]" />
                      <span>Read</span>
                      {otherAvatar && !workMode && (
                        <img
                          src={otherAvatar}
                          alt={`Read by ${other.display_name}`}
                          className="h-3.5 w-3.5 rounded-full object-cover"
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>{isOptimistic ? "Sending" : "Sent"}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
