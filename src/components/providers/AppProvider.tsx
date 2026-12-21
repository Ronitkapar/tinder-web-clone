"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  AppView,
  Match,
  Message,
  Profile,
  SwipeAction,
} from "@/types";
import * as api from "@/lib/api-client";
import {
  useRealtimeMatches,
  type RealtimeMatchEvent,
} from "@/hooks/useRealtimeMatches";
import {
  ToastContainer,
  type ToastItem,
  type ToastKind,
} from "@/components/shell/ToastContainer";
import type { OnboardingPayload } from "@/components/auth/OnboardingWizard";

interface AppContextValue {
  currentUser: Profile | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  needsOnboarding: boolean;
  completeOnboarding: (payload: OnboardingPayload) => Promise<void>;
  skipOnboarding: () => void;

  view: AppView;
  setView: (view: AppView) => void;

  discoveryQueue: Profile[];
  discoveryLoading: boolean;
  activeExploreTag: string | null;
  setExploreTag: (tag: string | null) => void;
  canRewind: boolean;

  matches: Match[];
  activeMatchId: string | null;
  activeMatch: Match | null;
  selectMatch: (matchId: string) => void;

  likesYou: Profile[];
  likesLoading: boolean;

  pendingMatch: Match | null;
  dismissMatchModal: () => void;

  darkMode: boolean;
  toggleDarkMode: () => void;
  workMode: boolean;
  toggleWorkMode: () => void;
  setWorkMode: (value: boolean) => void;

  safetyOpen: boolean;
  setSafetyOpen: (open: boolean) => void;

  notify: (message: string, kind?: ToastKind) => void;

  handleDemoLogin: () => Promise<void>;
  handleSignIn: (email: string, password: string) => Promise<void>;
  handleSignUp: (email: string, password: string) => Promise<boolean>;
  handleSignOut: () => Promise<void>;

  handleSwipe: (target: Profile, action: SwipeAction) => Promise<void>;
  handleRewind: () => Promise<void>;
  handleMatchQuickMessage: (matchId: string, body: string) => Promise<void>;
  handleUnmatch: (matchId: string, reason?: string) => Promise<void>;
  handleReport: (
    targetId: string,
    kind: "report" | "block",
    reason: string
  ) => Promise<void>;
  handleMessageSent: (matchId: string, message: Message) => void;

  handleSaveProfile: (updates: api.ProfilePatchPayload) => Promise<void>;
  handleUploadPhoto: (file: File) => Promise<void>;
  handleDeletePhoto: (photoId: string) => Promise<void>;
  handleReorderPhotos: (orderedIds: string[]) => Promise<void>;

  refreshDiscovery: (exploreTag?: string | null) => Promise<void>;
  refreshMatches: () => Promise<void>;
  refreshLikesYou: () => Promise<void>;
  realtimeConnected: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}

const DARK_MODE_EVENT = "tinder-dark-mode-change";

function subscribeDarkMode(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DARK_MODE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DARK_MODE_EVENT, callback);
  };
}

function getDarkModeSnapshot() {
  try {
    return window.localStorage.getItem("tinder-dark-mode") === "1";
  } catch {
    return false;
  }
}

function getDarkModeServerSnapshot() {
  return false;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const pendingSignupCredsRef = useRef<{ email: string; password: string } | null>(
    null
  );

  const [view, setView] = useState<AppView>("discovery");
  const [activeExploreTag, setActiveExploreTag] = useState<string | null>(null);

  const [discoveryQueue, setDiscoveryQueue] = useState<Profile[]>([]);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [canRewind, setCanRewind] = useState(false);

  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);

  const [likesYou, setLikesYou] = useState<Profile[]>([]);
  const [likesLoading, setLikesLoading] = useState(false);

  const [pendingMatch, setPendingMatch] = useState<Match | null>(null);

  const darkMode = useSyncExternalStore(
    subscribeDarkMode,
    getDarkModeSnapshot,
    getDarkModeServerSnapshot
  );
  const [workMode, setWorkModeState] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimersRef.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete toastTimersRef.current[id];
    }
  }, []);

  const notify = useCallback(
    (message: string, kind: ToastKind = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
      toastTimersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  // Sync theme preferences with <html> class and clean up toast timers
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const toggleDarkMode = useCallback(() => {
    const next = !getDarkModeSnapshot();
    try {
      window.localStorage.setItem("tinder-dark-mode", next ? "1" : "0");
    } catch {
      // ignore storage errors
    }
    document.documentElement.classList.toggle("dark", next);
    window.dispatchEvent(new Event(DARK_MODE_EVENT));
  }, []);

  const setWorkMode = useCallback((value: boolean) => {
    setWorkModeState(value);
    document.documentElement.classList.toggle("work-mode", value);
  }, []);

  const toggleWorkMode = useCallback(() => {
    setWorkModeState((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("work-mode", next);
      return next;
    });
  }, []);

  // Data loaders
  const refreshDiscovery = useCallback(
    async (exploreTagOverride?: string | null) => {
      const tag =
        exploreTagOverride !== undefined ? exploreTagOverride : activeExploreTag;
      setDiscoveryLoading(true);
      try {
        const res = await api.fetchDiscovery({ exploreTag: tag, limit: 25 });
        setDiscoveryQueue(res.profiles ?? []);
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not load discovery feed.",
          "error"
        );
      } finally {
        setDiscoveryLoading(false);
      }
    },
    [activeExploreTag, notify]
  );

  const refreshMatches = useCallback(async () => {
    try {
      const res = await api.fetchMatches();
      setMatches(res.matches ?? []);
    } catch {
      // silent background refresh
    }
  }, []);

  const refreshLikesYou = useCallback(async () => {
    setLikesLoading(true);
    try {
      const res = await api.fetchLikesYou();
      setLikesYou(res.profiles ?? []);
    } catch {
      // silent background refresh
    } finally {
      setLikesLoading(false);
    }
  }, []);

  const loadWorkspace = useCallback(
    async (exploreTag: string | null = null) => {
      setDiscoveryLoading(true);
      setLikesLoading(true);
      const [discRes, matchRes, likesRes] = await Promise.allSettled([
        api.fetchDiscovery({ exploreTag, limit: 25 }),
        api.fetchMatches(),
        api.fetchLikesYou(),
      ]);

      if (discRes.status === "fulfilled") {
        setDiscoveryQueue(discRes.value.profiles ?? []);
      }
      if (matchRes.status === "fulfilled") {
        setMatches(matchRes.value.matches ?? []);
      }
      if (likesRes.status === "fulfilled") {
        setLikesYou(likesRes.value.profiles ?? []);
      }
      setDiscoveryLoading(false);
      setLikesLoading(false);
    },
    []
  );

  // Hydrate initial session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const summary = await api.fetchMe(true);
        if (!active) return;
        if (summary.profile) {
          setCurrentUser(summary.profile);
          await loadWorkspace(null);
        } else {
          setCurrentUser(null);
        }
      } catch {
        if (!active) return;
        setCurrentUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  // Realtime updates for matches & incoming messages
  const handleRealtimeEvent = useCallback(
    (event: RealtimeMatchEvent) => {
      if (event.type === "match_insert" || event.type === "match_update") {
        void refreshMatches();
        void refreshLikesYou();
        return;
      }

      if (event.type === "message_insert" && event.message) {
        const incoming = event.message;
        const isCurrentChat =
          view === "chat" && activeMatchId === incoming.match_id;
        const fromOther = currentUser && incoming.sender_id !== currentUser.id;

        setMatches((prev) => {
          const exists = prev.some((m) => m.id === incoming.match_id);
          if (!exists) {
            void refreshMatches();
            return prev;
          }
          return prev.map((m) => {
            if (m.id !== incoming.match_id) return m;
            return {
              ...m,
              last_message: incoming,
              unread_count:
                fromOther && !isCurrentChat
                  ? (m.unread_count || 0) + 1
                  : m.unread_count,
            };
          });
        });
      }
    },
    [activeMatchId, currentUser, refreshLikesYou, refreshMatches, view]
  );

  const { connected: realtimeConnected } = useRealtimeMatches(
    currentUser?.id ?? null,
    handleRealtimeEvent
  );

  // Auth handlers
  const handleDemoLogin = useCallback(async () => {
    setAuthError(null);
    const res = await api.loginWithDemo();
    setCurrentUser(res.profile);
    setNeedsOnboarding(false);
    setActiveExploreTag(null);
    setView("discovery");
    await loadWorkspace(null);
    notify(`Signed in as ${res.profile.display_name.split(" ")[0]}`, "success");
  }, [loadWorkspace, notify]);

  const handleSignIn = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      const res = await api.signIn(email, password);
      setCurrentUser(res.profile);
      setNeedsOnboarding(false);
      setActiveExploreTag(null);
      setView("discovery");
      await loadWorkspace(null);
    },
    [loadWorkspace]
  );

  const handleSignUp = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    pendingSignupCredsRef.current = { email, password };
    setNeedsOnboarding(true);
    return true;
  }, []);

  const completeOnboarding = useCallback(
    async (data: OnboardingPayload) => {
      let profile: Profile;

      if (pendingSignupCredsRef.current) {
        const creds = pendingSignupCredsRef.current;
        const res = await api.signUp({
          email: creds.email,
          password: creds.password,
          display_name: data.display_name,
          birth_date: data.birth_date,
          gender: data.gender,
          interested_in: data.interested_in,
          city: data.city,
        });
        pendingSignupCredsRef.current = null;
        profile = res.profile;
      } else {
        const res = await api.updateProfile({
          display_name: data.display_name,
          birth_date: data.birth_date,
          gender: data.gender,
          interested_in: data.interested_in,
          city: data.city,
          interests: data.interests,
        });
        profile = res.profile;
      }

      if (data.interests.length > 0) {
        try {
          const updated = await api.updateProfile({
            interests: data.interests,
          });
          profile = updated.profile;
        } catch {
          // non-fatal
        }
      }

      if (data.photoFile) {
        try {
          const uploaded = await api.uploadProfilePhoto(data.photoFile);
          profile = {
            ...profile,
            photos: [...(profile.photos ?? []), uploaded.photo],
          };
        } catch (err) {
          notify(
            err instanceof Error
              ? err.message
              : "Photo upload skipped. You can add photos in Edit Profile.",
            "error"
          );
        }
      }

      setCurrentUser(profile);
      setNeedsOnboarding(false);
      setView("discovery");
      await loadWorkspace(null);
      notify("Welcome to Tinder!", "success");
    },
    [loadWorkspace, notify]
  );

  const skipOnboarding = useCallback(() => {
    pendingSignupCredsRef.current = null;
    setNeedsOnboarding(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await api.signOut();
    } catch {
      // clear local state anyway
    }
    setCurrentUser(null);
    setDiscoveryQueue([]);
    setMatches([]);
    setLikesYou([]);
    setActiveMatchId(null);
    setActiveExploreTag(null);
    setPendingMatch(null);
    setCanRewind(false);
    setWorkMode(false);
    setView("discovery");
  }, [setWorkMode]);

  // Explore tag filter
  const setExploreTag = useCallback(
    (tag: string | null) => {
      setActiveExploreTag(tag);
      void refreshDiscovery(tag);
    },
    [refreshDiscovery]
  );

  // Select match for chat
  const selectMatch = useCallback((matchId: string) => {
    setActiveMatchId(matchId);
    setView("chat");
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, unread_count: 0 } : m))
    );
    void api.markMatchRead(matchId).catch(() => {});
  }, []);

  // Swipe action handler
  const handleSwipe = useCallback(
    async (target: Profile, action: SwipeAction) => {
      // Optimistically remove from discovery queue & likes list
      setDiscoveryQueue((prev) => prev.filter((p) => p.id !== target.id));
      setLikesYou((prev) => prev.filter((p) => p.id !== target.id));
      setCanRewind(true);

      try {
        const result = await api.recordSwipe(target.id, action);
        if (result.matched && result.match) {
          const newMatch = result.match;
          setMatches((prev) => {
            if (prev.some((m) => m.id === newMatch.id)) return prev;
            return [newMatch, ...prev];
          });
          setPendingMatch(newMatch);
        } else if (action === "superlike") {
          notify(
            `You Super Liked ${target.display_name.split(" ")[0]}!`,
            "info"
          );
        }
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not record swipe.",
          "error"
        );
        // Roll back target into front of queue on error
        setDiscoveryQueue((prev) =>
          prev.some((p) => p.id === target.id) ? prev : [target, ...prev]
        );
      }
    },
    [notify]
  );

  const handleRewind = useCallback(async () => {
    try {
      const result = await api.rewindLastSwipe();
      if (!result.rewound || !result.target_profile) {
        setCanRewind(false);
        notify("Nothing to rewind right now.", "info");
        return;
      }
      const restored = result.target_profile;
      setDiscoveryQueue((prev) => [
        restored,
        ...prev.filter((p) => p.id !== restored.id),
      ]);
      if (restored.liked_you || restored.superliked_you) {
        setLikesYou((prev) =>
          prev.some((p) => p.id === restored.id) ? prev : [restored, ...prev]
        );
      }
      setCanRewind(false);
      notify(`Rewound ${restored.display_name.split(" ")[0]}`, "info");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Could not rewind swipe.",
        "error"
      );
    }
  }, [notify]);

  const dismissMatchModal = useCallback(() => {
    setPendingMatch(null);
  }, []);

  const handleMatchQuickMessage = useCallback(
    async (matchId: string, body: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      try {
        const res = await api.sendMessage(matchId, {
          body: trimmed,
          kind: "text",
        });
        setMatches((prev) =>
          prev.map((m) =>
            m.id === matchId
              ? { ...m, last_message: res.message, unread_count: 0 }
              : m
          )
        );
        setPendingMatch(null);
        setActiveMatchId(matchId);
        setView("chat");
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not send message.",
          "error"
        );
      }
    },
    [notify]
  );

  const handleMessageSent = useCallback((matchId: string, message: Message) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, last_message: message, unread_count: 0 } : m
      )
    );
  }, []);

  const handleUnmatch = useCallback(
    async (matchId: string, reason?: string) => {
      try {
        await api.unmatch(matchId, reason);
        setMatches((prev) => prev.filter((m) => m.id !== matchId));
        if (activeMatchId === matchId) {
          setActiveMatchId(null);
          setView("discovery");
        }
        notify("Unmatched", "info");
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not unmatch.",
          "error"
        );
      }
    },
    [activeMatchId, notify]
  );

  const handleReport = useCallback(
    async (targetId: string, kind: "report" | "block", reason: string) => {
      try {
        await api.reportOrBlock({ targetId, kind, reason });
        setDiscoveryQueue((prev) => prev.filter((p) => p.id !== targetId));
        setLikesYou((prev) => prev.filter((p) => p.id !== targetId));
        if (kind === "block") {
          setMatches((prev) =>
            prev.filter((m) => m.other_profile.id !== targetId)
          );
          if (
            activeMatchId &&
            matches.find((m) => m.id === activeMatchId)?.other_profile.id ===
              targetId
          ) {
            setActiveMatchId(null);
            setView("discovery");
          }
        }
        notify(
          kind === "block"
            ? "Account blocked and removed from your feed."
            : "Report submitted. Thank you for keeping Tinder safe.",
          "success"
        );
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not submit report.",
          "error"
        );
      }
    },
    [activeMatchId, matches, notify]
  );

  // Profile & photo mutations
  const handleSaveProfile = useCallback(
    async (updates: api.ProfilePatchPayload) => {
      try {
        const res = await api.updateProfile(updates);
        setCurrentUser(res.profile);
        notify("Profile saved", "success");
        // Refresh discovery feed if discovery preferences changed
        if (
          updates.min_age !== undefined ||
          updates.max_age !== undefined ||
          updates.max_distance_km !== undefined ||
          updates.interested_in !== undefined ||
          updates.global_mode !== undefined
        ) {
          void refreshDiscovery();
        }
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not save profile.",
          "error"
        );
        throw err;
      }
    },
    [notify, refreshDiscovery]
  );

  const handleUploadPhoto = useCallback(
    async (file: File) => {
      try {
        const res = await api.uploadProfilePhoto(file);
        setCurrentUser((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            photos: [...(prev.photos ?? []), res.photo],
          };
        });
        notify("Photo uploaded", "success");
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not upload photo.",
          "error"
        );
      }
    },
    [notify]
  );

  const handleDeletePhoto = useCallback(
    async (photoId: string) => {
      try {
        await api.deleteProfilePhoto(photoId);
        setCurrentUser((prev) => {
          if (!prev) return prev;
          const remaining = (prev.photos ?? [])
            .filter((p) => p.id !== photoId)
            .map((p, idx) => ({ ...p, position: idx, is_primary: idx === 0 }));
          return { ...prev, photos: remaining };
        });
        notify("Photo removed", "info");
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not remove photo.",
          "error"
        );
      }
    },
    [notify]
  );

  const handleReorderPhotos = useCallback(
    async (orderedIds: string[]) => {
      setCurrentUser((prev) => {
        if (!prev) return prev;
        const map = new Map(prev.photos.map((p) => [p.id, p]));
        const reordered = orderedIds
          .map((id) => map.get(id))
          .filter((p): p is NonNullable<typeof p> => !!p)
          .map((p, idx) => ({ ...p, position: idx, is_primary: idx === 0 }));
        return { ...prev, photos: reordered };
      });
      try {
        const res = await api.reorderProfilePhotos(orderedIds);
        setCurrentUser((prev) =>
          prev ? { ...prev, photos: res.photos } : prev
        );
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not reorder photos.",
          "error"
        );
      }
    },
    [notify]
  );

  const activeMatch = useMemo(
    () => matches.find((m) => m.id === activeMatchId) ?? null,
    [matches, activeMatchId]
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AppContextValue>(
    () => ({
      currentUser,
      authLoading,
      authError,
      clearAuthError,
      needsOnboarding,
      completeOnboarding,
      skipOnboarding,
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
      handleDemoLogin,
      handleSignIn,
      handleSignUp,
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
      refreshMatches,
      refreshLikesYou,
      realtimeConnected,
    }),
    [
      currentUser,
      authLoading,
      authError,
      clearAuthError,
      needsOnboarding,
      completeOnboarding,
      skipOnboarding,
      view,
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
      notify,
      handleDemoLogin,
      handleSignIn,
      handleSignUp,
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
      refreshMatches,
      refreshLikesYou,
      realtimeConnected,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  );
}
