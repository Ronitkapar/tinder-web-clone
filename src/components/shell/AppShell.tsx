"use client";

import { useState } from "react";
import { Compass, Flame, Heart, MessageCircle, User } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { Sidebar } from "./Sidebar";
import { ShortcutHintBar } from "./ShortcutHintBar";
import { WorkModeOverlay } from "./WorkModeOverlay";
import { SafetyModal } from "./SafetyModal";
import { DiscoveryDeck } from "@/components/discovery/DiscoveryDeck";
import { ExploreView } from "@/components/explore/ExploreView";
import { LikesYouView } from "@/components/likes/LikesYouView";
import { MatchModal } from "@/components/match/MatchModal";
import { ChatView } from "@/components/chat/ChatView";
import { EditProfileView } from "@/components/profile/EditProfileView";
import { SettingsView } from "@/components/profile/SettingsView";
import { cn } from "@/lib/utils";

export function AppShell() {
  const {
    currentUser,
    view,
    setView,
    discoveryQueue,
    discoveryLoading,
    activeExploreTag,
    setExploreTag,
    canRewind,
    matches,
    activeMatchId,
    activeMatch,
    selectMatch,
    likesYou,
    likesLoading,
    pendingMatch,
    dismissMatchModal,
    darkMode,
    toggleDarkMode,
    workMode,
    toggleWorkMode,
    setWorkMode,
    safetyOpen,
    setSafetyOpen,
    notify,
    handleSignOut,
    handleSwipe,
    handleRewind,
    handleMatchQuickMessage,
    handleUnmatch,
    handleReport,
    handleMessageSent,
    handleSaveProfile,
    handleUploadPhoto,
    handleDeletePhoto,
    handleReorderPhotos,
    refreshDiscovery,
  } = useApp();

  const [mobileShowList, setMobileShowList] = useState(false);

  if (!currentUser) return null;

  const anyModalOpen = !!pendingMatch || safetyOpen;
  const unreadTotal = matches.reduce((s, m) => s + (m.unread_count || 0), 0);

  return (
    <div
      className={cn(
        "relative h-dvh w-full flex overflow-hidden bg-stage text-ink",
        workMode && "work-mode-active"
      )}
    >
      {/* Work Mode disguise overlay */}
      <WorkModeOverlay active={workMode} onExit={() => setWorkMode(false)} />

      {/* Persistent Left Sidebar (~375px fixed on desktop >=1024px) */}
      <div
        className={cn(
          "h-full lg:flex lg:w-[375px] shrink-0",
          mobileShowList ? "flex w-full" : "hidden"
        )}
      >
        <Sidebar
          currentUser={currentUser}
          activeView={view}
          matches={matches}
          likesYou={likesYou}
          activeMatchId={activeMatchId}
          darkMode={darkMode}
          workMode={workMode}
          onChangeView={(nextView) => {
            setView(nextView);
            setMobileShowList(false);
          }}
          onSelectMatch={(matchId) => {
            selectMatch(matchId);
            setMobileShowList(false);
          }}
          onOpenSafety={() => setSafetyOpen(true)}
          onToggleWorkMode={toggleWorkMode}
          onToggleDarkMode={toggleDarkMode}
          onSignOut={handleSignOut}
        />
      </div>

      {/* Main Stage */}
      <main
        className={cn(
          "flex-1 min-w-0 h-full flex flex-col bg-stage relative overflow-hidden",
          mobileShowList && "hidden lg:flex",
          workMode && "pt-[144px]"
        )}
      >
        <div className="flex-1 min-h-0 relative">
          {view === "discovery" && (
            <div className="h-full flex flex-col">
              <div className="flex-1 min-h-0 flex items-center justify-center px-3 sm:px-6 pt-2 pb-1">
                <DiscoveryDeck
                  profiles={discoveryQueue}
                  currentUser={currentUser}
                  loading={discoveryLoading}
                  canRewind={canRewind}
                  activeExploreTag={activeExploreTag}
                  modalOpen={anyModalOpen}
                  workMode={workMode}
                  onSwipe={handleSwipe}
                  onRewind={handleRewind}
                  onClearExploreTag={() => setExploreTag(null)}
                  onOpenExplore={() => setView("explore")}
                  onRefresh={() => void refreshDiscovery()}
                  onReport={(profile, reason) =>
                    handleReport(profile.id, "report", reason)
                  }
                  onNotify={(message, variant) => notify(message, variant)}
                />
              </div>
              <ShortcutHintBar className="shrink-0 pb-2" />
            </div>
          )}

          {view === "explore" && (
            <ExploreView
              activeTag={activeExploreTag}
              profiles={discoveryQueue}
              workMode={workMode}
              onSelectCategory={(tag) => {
                setExploreTag(tag);
                setView("discovery");
              }}
            />
          )}

          {view === "likes" && (
            <LikesYouView
              profiles={likesYou}
              loading={likesLoading}
              workMode={workMode}
              onLikeBack={(profile, action = "like") =>
                handleSwipe(profile, action)
              }
              onPass={(profile) => handleSwipe(profile, "nope")}
              onGoToDiscovery={() => setView("discovery")}
            />
          )}

          {view === "chat" && (
            <ChatView
              match={activeMatch}
              currentUser={currentUser}
              workMode={workMode}
              onBack={() => {
                setView("discovery");
                setMobileShowList(true);
              }}
              onUnmatch={handleUnmatch}
              onReport={handleReport}
              onMessageSent={handleMessageSent}
              onOpenSafety={() => setSafetyOpen(true)}
            />
          )}

          {view === "edit-profile" && (
            <EditProfileView
              profile={currentUser}
              workMode={workMode}
              onSaveProfile={handleSaveProfile}
              onUploadPhoto={handleUploadPhoto}
              onDeletePhoto={handleDeletePhoto}
              onReorderPhotos={handleReorderPhotos}
              onBack={() => setView("discovery")}
            />
          )}

          {view === "settings" && (
            <SettingsView
              profile={currentUser}
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
              onSavePreferences={handleSaveProfile}
              onOpenSafety={() => setSafetyOpen(true)}
              onSignOut={handleSignOut}
              onBack={() => setView("discovery")}
            />
          )}
        </div>

        {/* Mobile bottom nav bar (<1024px) */}
        <nav
          className="lg:hidden h-14 shrink-0 border-t border-line bg-sidebar flex items-center justify-around px-2"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            onClick={() => {
              setMobileShowList(false);
              setView("discovery");
            }}
            aria-label="Discovery"
            className={cn(
              "p-2 rounded-full transition-colors duration-150 cursor-pointer",
              !mobileShowList && view === "discovery"
                ? "text-tinder-pink"
                : "text-ink-muted"
            )}
          >
            <Flame className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileShowList(false);
              setView("explore");
            }}
            aria-label="Explore"
            className={cn(
              "p-2 rounded-full transition-colors duration-150 cursor-pointer",
              !mobileShowList && view === "explore"
                ? "text-tinder-pink"
                : "text-ink-muted"
            )}
          >
            <Compass className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileShowList(false);
              setView("likes");
            }}
            aria-label="Likes You"
            className={cn(
              "relative p-2 rounded-full transition-colors duration-150 cursor-pointer",
              !mobileShowList && view === "likes"
                ? "text-[#E6B800]"
                : "text-ink-muted"
            )}
          >
            <Heart className="w-6 h-6" />
            {likesYou.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E6B800]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileShowList(true)}
            aria-label="Matches and Messages"
            className={cn(
              "relative p-2 rounded-full transition-colors duration-150 cursor-pointer",
              mobileShowList || view === "chat"
                ? "text-tinder-pink"
                : "text-ink-muted"
            )}
          >
            <MessageCircle className="w-6 h-6" />
            {unreadTotal > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-tinder-pink" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileShowList(false);
              setView(view === "edit-profile" ? "settings" : "edit-profile");
            }}
            aria-label="Profile"
            className={cn(
              "p-2 rounded-full transition-colors duration-150 cursor-pointer",
              !mobileShowList &&
                (view === "edit-profile" || view === "settings")
                ? "text-tinder-pink"
                : "text-ink-muted"
            )}
          >
            <User className="w-6 h-6" />
          </button>
        </nav>
      </main>

      {/* Match Celebration Modal */}
      <MatchModal
        open={!!pendingMatch}
        match={pendingMatch}
        currentUser={currentUser}
        workMode={workMode}
        onClose={dismissMatchModal}
        onSendMessage={handleMatchQuickMessage}
      />

      {/* Safety Center Modal */}
      <SafetyModal
        isOpen={safetyOpen}
        onClose={() => setSafetyOpen(false)}
        workMode={workMode}
        onToggleWorkMode={toggleWorkMode}
      />
    </div>
  );
}
