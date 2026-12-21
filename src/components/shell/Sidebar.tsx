"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Flame,
  LogOut,
  Settings,
  ShieldCheck,
  UserPen,
} from "lucide-react";
import type { AppView, Match, Profile } from "@/types";
import { cn } from "@/lib/utils";
import { SidebarHeader } from "./SidebarHeader";
import { MatchesGrid } from "./MatchesGrid";
import { MessagesList } from "./MessagesList";

interface SidebarProps {
  currentUser: Profile;
  activeView: AppView;
  matches: Match[];
  likesYou: Profile[];
  activeMatchId: string | null;
  darkMode: boolean;
  workMode: boolean;
  onChangeView: (view: AppView) => void;
  onSelectMatch: (matchId: string) => void;
  onOpenSafety: () => void;
  onToggleWorkMode: () => void;
  onToggleDarkMode: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  currentUser,
  activeView,
  matches,
  likesYou,
  activeMatchId,
  darkMode,
  workMode,
  onChangeView,
  onSelectMatch,
  onOpenSafety,
  onToggleWorkMode,
  onToggleDarkMode,
  onSignOut,
}: SidebarProps) {
  const [tab, setTab] = useState<"matches" | "messages">("matches");
  const isAccountView =
    activeView === "edit-profile" || activeView === "settings";
  const unreadTotal = matches.reduce((sum, m) => sum + (m.unread_count || 0), 0);

  return (
    <aside className="w-full lg:w-[375px] shrink-0 h-full flex flex-col bg-sidebar border-r border-line select-none">
      <SidebarHeader
        currentUser={currentUser}
        activeView={activeView}
        darkMode={darkMode}
        workMode={workMode}
        onOpenProfile={() =>
          onChangeView(isAccountView ? "discovery" : "edit-profile")
        }
        onOpenExplore={() =>
          onChangeView(activeView === "explore" ? "discovery" : "explore")
        }
        onOpenSafety={onOpenSafety}
        onToggleWorkMode={onToggleWorkMode}
        onToggleDarkMode={onToggleDarkMode}
      />

      {isAccountView ? (
        <div className="flex-1 overflow-y-auto tinder-scroll flex flex-col justify-between p-4">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onChangeView("discovery")}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[14px] font-semibold text-ink hover:bg-hover transition-colors duration-150 cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Flame className="w-4.5 h-4.5 text-tinder-pink" />
                Back to Discovery
              </span>
              <ChevronRight className="w-4 h-4 text-ink-muted" />
            </button>

            <div className="my-3 border-t border-line" />

            <button
              type="button"
              onClick={() => onChangeView("edit-profile")}
              className={cn(
                "w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                activeView === "edit-profile"
                  ? "bg-tinder-pink/10 text-tinder-pink"
                  : "text-ink hover:bg-hover"
              )}
            >
              <span className="flex items-center gap-3">
                <UserPen className="w-4.5 h-4.5" />
                Edit Profile
              </span>
              <ChevronRight className="w-4 h-4 opacity-60" />
            </button>

            <button
              type="button"
              onClick={() => onChangeView("settings")}
              className={cn(
                "w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                activeView === "settings"
                  ? "bg-tinder-pink/10 text-tinder-pink"
                  : "text-ink hover:bg-hover"
              )}
            >
              <span className="flex items-center gap-3">
                <Settings className="w-4.5 h-4.5" />
                Discovery Settings
              </span>
              <ChevronRight className="w-4 h-4 opacity-60" />
            </button>

            <button
              type="button"
              onClick={onOpenSafety}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[14px] font-semibold text-ink hover:bg-hover transition-colors duration-150 cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="w-4.5 h-4.5 text-ink-muted" />
                Safety Center
              </span>
              <ChevronRight className="w-4 h-4 text-ink-muted" />
            </button>
          </div>

          <div className="pt-4 border-t border-line space-y-3">
            <div className="px-3.5">
              <p className="text-[12px] text-ink-muted truncate">
                Signed in as {currentUser.email || currentUser.display_name}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[14px] font-semibold text-nope hover:bg-nope/10 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              Sign out
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Segmented Matches / Messages underline tabs */}
          <div
            className="flex items-center gap-6 px-5 pt-3.5 border-b border-line shrink-0"
            role="tablist"
            aria-label="Connections"
          >
            {(["matches", "messages"] as const).map((key) => {
              const isActive = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTab(key)}
                  className={cn(
                    "relative pb-2.5 text-[15px] font-bold transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5",
                    isActive
                      ? "text-ink"
                      : "text-ink-muted hover:text-ink-secondary"
                  )}
                >
                  <span>{key === "matches" ? "Matches" : "Messages"}</span>
                  {key === "messages" && unreadTotal > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-tinder-pink text-white text-[11px] font-bold tabular-nums">
                      {unreadTotal}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-tab-underline"
                      className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-tinder-gradient-horizontal"
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 36,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scrollable tab panel */}
          <div className="flex-1 overflow-y-auto tinder-scroll">
            {tab === "matches" ? (
              <MatchesGrid
                matches={matches}
                likesYou={likesYou}
                activeMatchId={activeView === "chat" ? activeMatchId : null}
                likesActive={activeView === "likes"}
                workMode={workMode}
                onSelectLikes={() => onChangeView("likes")}
                onSelectMatch={(id) => {
                  onSelectMatch(id);
                }}
              />
            ) : (
              <MessagesList
                matches={matches}
                currentUserId={currentUser.id}
                activeMatchId={activeView === "chat" ? activeMatchId : null}
                workMode={workMode}
                onSelectMatch={(id) => {
                  onSelectMatch(id);
                }}
              />
            )}
          </div>
        </>
      )}
    </aside>
  );
}
