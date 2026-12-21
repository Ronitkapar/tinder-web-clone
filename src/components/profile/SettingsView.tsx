"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Globe2,
  Loader2,
  LogOut,
  MessageSquareText,
  Moon,
  ShieldCheck,
} from "lucide-react";
import type { Profile } from "@/types";
import { LIFESTYLE_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SettingsViewProps {
  profile: Profile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSavePreferences: (updates: Partial<Profile>) => Promise<void>;
  onOpenSafety: () => void;
  onSignOut: () => void;
  onBack?: () => void;
}

export function SettingsView({
  profile,
  darkMode,
  onToggleDarkMode,
  onSavePreferences,
  onOpenSafety,
  onSignOut,
  onBack,
}: SettingsViewProps) {
  const [maxDistance, setMaxDistance] = useState(profile.max_distance_km ?? 50);
  const [minAge, setMinAge] = useState(profile.min_age ?? 18);
  const [maxAge, setMaxAge] = useState(profile.max_age ?? 45);
  const [interestedIn, setInterestedIn] = useState(
    profile.interested_in ?? "everyone"
  );
  const [globalMode, setGlobalMode] = useState(profile.global_mode ?? false);
  const [readReceipts, setReadReceipts] = useState(
    profile.show_read_receipts ?? true
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePreferences({
        max_distance_km: maxDistance,
        min_age: minAge,
        max_age: maxAge,
        interested_in: interestedIn,
        global_mode: globalMode,
        show_read_receipts: readReceipts,
      });
    } finally {
      setSaving(false);
    }
  };

  const distancePct = ((maxDistance - 5) / (160 - 5)) * 100;
  const ageMinPct = ((minAge - 18) / (65 - 18)) * 100;
  const ageMaxPct = ((maxAge - 18) / (65 - 18)) * 100;

  return (
    <div className="h-full overflow-y-auto tinder-scroll px-4 sm:px-8 py-6">
      <div className="max-w-[600px] mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center bg-card border border-line text-ink hover:bg-hover cursor-pointer"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>
            )}
            <h1 className="text-[24px] font-extrabold tracking-[-0.025em] text-ink">
              Discovery settings
            </h1>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-tinder-gradient text-white text-[14px] font-bold hover:brightness-105 disabled:opacity-65 transition-[filter,opacity] duration-150 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Save
          </button>
        </div>

        {/* Discovery Controls */}
        <section className="rounded-2xl bg-card border border-line divide-y divide-line">
          {/* Distance */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-ink">
                Maximum distance
              </span>
              <span className="text-[15px] font-bold text-ink-secondary tabular-nums">
                {maxDistance} km
              </span>
            </div>
            <div className="relative h-6 flex items-center">
              <div className="w-full h-1 rounded-full bg-line overflow-hidden">
                <div
                  className="h-full bg-tinder-gradient-horizontal"
                  style={{ width: `${Math.max(0, Math.min(100, distancePct))}%` }}
                />
              </div>
              <input
                type="range"
                min={5}
                max={160}
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                aria-label="Maximum distance in kilometers"
                className="tinder-range absolute inset-0"
              />
            </div>
          </div>

          {/* Dual Age Range */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-ink">
                Age preference
              </span>
              <span className="text-[15px] font-bold text-ink-secondary tabular-nums">
                {minAge} - {maxAge}
              </span>
            </div>
            <div className="tinder-dual-range">
              <div className="w-full h-1 rounded-full bg-line relative">
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-tinder-gradient-horizontal"
                  style={{
                    left: `${ageMinPct}%`,
                    right: `${100 - ageMaxPct}%`,
                  }}
                />
              </div>
              <input
                type="range"
                min={18}
                max={65}
                value={minAge}
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), maxAge - 1);
                  setMinAge(val);
                }}
                aria-label="Minimum age"
                className="tinder-range"
              />
              <input
                type="range"
                min={18}
                max={65}
                value={maxAge}
                onChange={(e) => {
                  const val = Math.max(Number(e.target.value), minAge + 1);
                  setMaxAge(val);
                }}
                aria-label="Maximum age"
                className="tinder-range"
              />
            </div>
          </div>

          {/* Show Me */}
          <div className="p-5 space-y-3">
            <span className="block text-[15px] font-semibold text-ink">
              Show me
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LIFESTYLE_OPTIONS.interested_in.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInterestedIn(opt.value)}
                  className={cn(
                    "py-2.5 px-3 rounded-xl border text-[13px] font-semibold transition-colors duration-150 cursor-pointer",
                    interestedIn === opt.value
                      ? "border-tinder-pink bg-tinder-pink/10 text-tinder-pink"
                      : "border-line bg-subtle text-ink-secondary hover:border-line-strong"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Global Mode */}
          <ToggleRow
            icon={Globe2}
            title="Global mode"
            description="See people around the world when you run out nearby."
            checked={globalMode}
            onToggle={() => setGlobalMode((v) => !v)}
          />
        </section>

        {/* App Preferences */}
        <section className="rounded-2xl bg-card border border-line divide-y divide-line">
          <ToggleRow
            icon={Moon}
            title="Dark mode"
            description="Switch to a deeper surface palette for low-light browsing."
            checked={darkMode}
            onToggle={onToggleDarkMode}
          />
          <ToggleRow
            icon={MessageSquareText}
            title="Read receipts"
            description="Show matches when their messages have been read."
            checked={readReceipts}
            onToggle={() => setReadReceipts((v) => !v)}
          />
        </section>

        {/* Account */}
        <section className="rounded-2xl bg-card border border-line divide-y divide-line">
          <div className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold text-ink">Account</p>
              <p className="text-[13px] text-ink-muted mt-0.5">
                {profile.email || profile.display_name}
              </p>
            </div>
            <span className="text-[12px] font-semibold text-ink-muted">
              {profile.is_demo ? "Demo account" : "Active"}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSafety}
            className="w-full p-5 flex items-center gap-3 text-left hover:bg-hover transition-colors duration-150 cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-tinder-pink shrink-0" />
            <div>
              <p className="text-[15px] font-semibold text-ink">Safety Center</p>
              <p className="text-[13px] text-ink-muted">
                Dating safety tips and discreet privacy tools.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full p-5 flex items-center justify-center gap-2 text-[15px] font-bold text-nope hover:bg-nope/8 transition-colors duration-150 cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5" />
            Sign out
          </button>
        </section>
      </div>
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="p-5 flex items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <Icon className="w-5 h-5 text-ink-muted shrink-0 mt-0.5" />
        <div>
          <p className="text-[15px] font-semibold text-ink">{title}</p>
          <p className="text-[13px] text-ink-muted leading-snug mt-0.5">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={cn(
          "relative w-12 h-7 rounded-full transition-colors duration-150 cursor-pointer shrink-0",
          checked ? "bg-tinder-pink" : "bg-line-strong"
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform duration-150",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}
