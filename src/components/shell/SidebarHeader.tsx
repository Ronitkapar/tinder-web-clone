"use client";

import {
  Briefcase,
  Compass,
  Moon,
  Shield,
  Sun,
} from "lucide-react";
import type { AppView, Profile } from "@/types";
import { cn, getPrimaryPhotoUrl } from "@/lib/utils";

interface SidebarHeaderProps {
  currentUser: Profile;
  activeView: AppView;
  darkMode: boolean;
  workMode: boolean;
  onOpenProfile: () => void;
  onOpenExplore: () => void;
  onOpenSafety: () => void;
  onToggleWorkMode: () => void;
  onToggleDarkMode: () => void;
}

export function SidebarHeader({
  currentUser,
  activeView,
  darkMode,
  workMode,
  onOpenProfile,
  onOpenExplore,
  onOpenSafety,
  onToggleWorkMode,
  onToggleDarkMode,
}: SidebarHeaderProps) {
  const avatarUrl = getPrimaryPhotoUrl(currentUser);
  const firstName = currentUser.display_name?.split(" ")[0] || "You";

  return (
    <header className="h-[72px] shrink-0 px-3.5 flex items-center justify-between gap-2 bg-tinder-gradient text-white shadow-[0_1px_6px_rgba(0,0,0,0.12)]">
      {/* Current User Avatar + Name */}
      <button
        type="button"
        onClick={onOpenProfile}
        aria-label="Open profile and settings"
        className={cn(
          "flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full transition-colors duration-150 cursor-pointer min-w-0",
          activeView === "edit-profile" || activeView === "settings"
            ? "bg-white/25"
            : "hover:bg-black/15"
        )}
      >
        <div className="w-9 h-9 rounded-full overflow-hidden bg-white/25 ring-2 ring-white/40 shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={currentUser.display_name}
              data-profile-photo="true"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[14px] font-bold">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <span className="text-[15px] font-bold tracking-[-0.01em] truncate">
          {firstName}
        </span>
      </button>

      {/* Action Icon Cluster */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenExplore}
          title="Explore"
          aria-label="Explore categories"
          aria-pressed={activeView === "explore"}
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer",
            activeView === "explore"
              ? "bg-white text-tinder-pink shadow-sm"
              : "bg-black/20 hover:bg-black/30 text-white"
          )}
        >
          <Compass className="w-[18px] h-[18px]" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={onOpenSafety}
          title="Safety Center"
          aria-label="Open Safety Center"
          className="w-9 h-9 rounded-full flex items-center justify-center bg-black/20 hover:bg-black/30 text-white transition-colors duration-150 cursor-pointer"
        >
          <Shield className="w-[17px] h-[17px]" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={onToggleWorkMode}
          title={workMode ? "Exit Work Mode" : "Work Mode"}
          aria-label={workMode ? "Exit Work Mode" : "Enable Work Mode"}
          aria-pressed={workMode}
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer",
            workMode
              ? "bg-white text-tinder-pink shadow-sm"
              : "bg-black/20 hover:bg-black/30 text-white"
          )}
        >
          <Briefcase className="w-[17px] h-[17px]" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={onToggleDarkMode}
          title={darkMode ? "Light mode" : "Dark mode"}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="w-9 h-9 rounded-full flex items-center justify-center bg-black/20 hover:bg-black/30 text-white transition-colors duration-150 cursor-pointer"
        >
          {darkMode ? (
            <Sun className="w-[17px] h-[17px]" strokeWidth={2.2} />
          ) : (
            <Moon className="w-[17px] h-[17px]" strokeWidth={2.2} />
          )}
        </button>
      </div>
    </header>
  );
}
