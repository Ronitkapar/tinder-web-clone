"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageCircleHeart, Shield, X } from "lucide-react";
import { useRealtimeChat } from "@/hooks/useRealtimeChat";
import type { Match, Message, MessageKind, Profile } from "@/types";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { RightProfilePanel } from "./RightProfilePanel";
import { UnmatchModal } from "./UnmatchModal";
import { ReportModal } from "./ReportModal";

export interface ChatViewProps {
  match: Match | null;
  currentUser: Profile;
  workMode?: boolean;
  onBack?: () => void;
  onUnmatch?: (matchId: string, reason?: string) => void | Promise<void>;
  onReport?: (
    targetId: string,
    kind: "report" | "block",
    reason: string
  ) => void | Promise<void>;
  onMessageSent?: (matchId: string, message: Message) => void;
  onOpenSafety?: () => void;
}

export function ChatView({
  match,
  currentUser,
  workMode = false,
  onBack,
  onUnmatch,
  onReport,
  onMessageSent,
  onOpenSafety,
}: ChatViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unmatchOpen, setUnmatchOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const matchId = match?.id ?? null;

  const handleSentCallback = useCallback(
    (message: Message) => {
      if (matchId) {
        onMessageSent?.(matchId, message);
      }
    },
    [matchId, onMessageSent]
  );

  const { messages, loading, sending, error, sendMessage, retryLoad } =
    useRealtimeChat(matchId, currentUser.id, {
      onMessageSent: handleSentCallback,
    });

  // Close transient overlays when switching matches
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setDrawerOpen(false);
      setUnmatchOpen(false);
      setReportOpen(false);
      setSafetyOpen(false);
    });
    return () => window.cancelAnimationFrame(id);
  }, [matchId]);

  const handleSend = useCallback(
    async (
      body: string,
      kind: MessageKind = "text",
      mediaUrl?: string | null
    ) => {
      await sendMessage(body, kind, mediaUrl);
    },
    [sendMessage]
  );

  const handleOpenSafety = useCallback(() => {
    if (onOpenSafety) {
      onOpenSafety();
    } else {
      setSafetyOpen(true);
    }
  }, [onOpenSafety]);

  if (!match) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-white px-6 text-center dark:bg-[#000000]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F2F4] text-[#656E7B] dark:bg-[#1A1E24] dark:text-[#939BA7]">
          <MessageCircleHeart className="h-8 w-8" />
        </div>
        <h2 className="text-[20px] font-bold tracking-tight text-[#21262E] dark:text-[#F0F2F4]">
          Pick a match to start chatting
        </h2>
        <p className="mt-1.5 max-w-xs text-[14px] text-[#656E7B] dark:text-[#939BA7]">
          Select someone from your Matches or Messages list on the left to open
          your conversation.
        </p>
      </div>
    );
  }

  const profile = match.other_profile;

  return (
    <div className="relative flex h-full w-full min-w-0 overflow-hidden bg-white dark:bg-[#000000]">
      {/* Center chat pane */}
      <div className="flex h-full min-w-0 flex-1 flex-col bg-white dark:bg-[#000000]">
        <ChatHeader
          match={match}
          workMode={workMode}
          isProfilePanelOpen={drawerOpen}
          onBack={onBack}
          onToggleProfilePanel={() => setDrawerOpen((prev) => !prev)}
          onOpenSafety={handleOpenSafety}
          onOpenReport={() => setReportOpen(true)}
          onOpenUnmatch={() => setUnmatchOpen(true)}
        />

        <MessageList
          match={match}
          currentUser={currentUser}
          messages={messages}
          loading={loading}
          error={error}
          workMode={workMode}
          onRetry={retryLoad}
        />

        <MessageComposer
          matchName={profile.display_name}
          sending={sending}
          showIcebreakers={!loading && messages.length === 0}
          onSend={handleSend}
        />
      </div>

      {/* Right docked profile panel on >= 1280px (xl) */}
      <div className="hidden h-full w-[340px] shrink-0 border-l border-[#E8EBEE] dark:border-[#21262E] xl:flex">
        <RightProfilePanel
          key={profile.id}
          profile={profile}
          currentUser={currentUser}
          workMode={workMode}
          onUnmatch={() => setUnmatchOpen(true)}
          onReport={() => setReportOpen(true)}
        />
      </div>

      {/* Toggleable overlay drawer on < 1280px */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end xl:hidden">
          <button
            type="button"
            aria-label="Close profile panel"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-[340px] max-w-[90vw] border-l border-[#E8EBEE] bg-white shadow-[-16px_0_40px_rgba(0,0,0,0.2)] dark:border-[#21262E] dark:bg-[#000000]">
            <RightProfilePanel
              key={`${profile.id}-drawer`}
              profile={profile}
              currentUser={currentUser}
              workMode={workMode}
              onClose={() => setDrawerOpen(false)}
              onUnmatch={() => {
                setDrawerOpen(false);
                setUnmatchOpen(true);
              }}
              onReport={() => {
                setDrawerOpen(false);
                setReportOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <UnmatchModal
        isOpen={unmatchOpen}
        matchName={profile.display_name}
        onClose={() => setUnmatchOpen(false)}
        onConfirm={(reason) => onUnmatch?.(match.id, reason)}
      />

      <ReportModal
        isOpen={reportOpen}
        targetName={profile.display_name}
        onClose={() => setReportOpen(false)}
        onSubmit={(kind, reason) => onReport?.(profile.id, kind, reason)}
      />

      {/* Fallback Safety Center modal when host doesn't pass onOpenSafety */}
      {safetyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSafetyOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-safety-title"
            className="w-full max-w-md rounded-3xl border border-[#E8EBEE] bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.28)] dark:border-[#2A3038] dark:bg-[#111418]"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#106BFF]/10 text-[#106BFF] dark:bg-[#106BFF]/20 dark:text-[#66A3FF]">
                <Shield className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setSafetyOpen(false)}
                aria-label="Close safety dialog"
                className="rounded-full p-2 text-[#656E7B] transition-colors duration-150 hover:bg-[#F0F2F4] dark:text-[#939BA7] dark:hover:bg-[#1A1E24]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3
              id="chat-safety-title"
              className="mt-4 text-[19px] font-bold text-[#21262E] dark:text-[#F0F2F4]"
            >
              Safety tools
            </h3>
            <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-[#656E7B] dark:text-[#939BA7]">
              <li>Keep conversations in the app until you feel comfortable.</li>
              <li>Never send money or share financial details with a match.</li>
              <li>Meet in a public spot and tell a friend where you are going.</li>
            </ul>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSafetyOpen(false);
                  setReportOpen(true);
                }}
                className="rounded-full border border-[#D4D8DE] px-4 py-2 text-[14px] font-semibold text-[#21262E] transition-colors duration-150 hover:bg-[#F0F2F4] dark:border-[#2C323B] dark:text-[#F0F2F4] dark:hover:bg-[#1A1E24]"
              >
                Report {profile.display_name}
              </button>
              <button
                type="button"
                onClick={() => setSafetyOpen(false)}
                className="rounded-full bg-[#106BFF] px-5 py-2 text-[14px] font-semibold text-white transition-opacity duration-150 hover:opacity-95"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
