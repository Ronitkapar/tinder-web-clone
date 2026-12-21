"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2, Sparkles, X } from "lucide-react";
import { TinderFlame } from "@/components/shell/TinderFlame";
import { cn } from "@/lib/utils";

interface AuthScreenProps {
  onDemoLogin: () => Promise<void>;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<boolean>;
  loading?: boolean;
  error?: string | null;
  onClearError?: () => void;
}

const BACKDROP_CARDS = [
  {
    name: "Maya, 26",
    city: "San Francisco",
    gradient: "from-[#FF6036] via-[#FD267A] to-[#8F1D5B]",
    rotate: "-10deg",
    offset: "left-[5%] top-[16%]",
  },
  {
    name: "Liam, 29",
    city: "Oakland",
    gradient: "from-[#2D2A4A] via-[#6F2DBD] to-[#FD267A]",
    rotate: "9deg",
    offset: "right-[5%] top-[18%]",
  },
  {
    name: "Chloe, 25",
    city: "Palo Alto",
    gradient: "from-[#FF9068] via-[#FD267A] to-[#3B1D5E]",
    rotate: "-6deg",
    offset: "left-[12%] bottom-[8%]",
  },
  {
    name: "Noah, 28",
    city: "Berkeley",
    gradient: "from-[#1A2980] via-[#26D0CE] to-[#191654]",
    rotate: "7deg",
    offset: "right-[11%] bottom-[10%]",
  },
];

export function AuthScreen({
  onDemoLogin,
  onSignIn,
  onSignUp,
  loading = false,
  error = null,
  onClearError,
}: AuthScreenProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoSubmitting, setDemoSubmitting] = useState(false);

  const displayedError = localError || error;

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const openModal = (nextMode: "signin" | "signup") => {
    setMode(nextMode);
    setLocalError(null);
    onClearError?.();
    setModalOpen(true);
  };

  const handleDemo = async () => {
    setLocalError(null);
    onClearError?.();
    setDemoSubmitting(true);
    try {
      await onDemoLogin();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Could not sign in as demo user."
      );
    } finally {
      setDemoSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError?.();

    if (!email.trim() || !password) {
      setLocalError("Please enter your email and password.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        await onSignIn(email.trim(), password);
      } else {
        await onSignUp(email.trim(), password);
      }
      setModalOpen(false);
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const busy = loading || submitting || demoSubmitting;

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0E0F13] text-white flex flex-col">
      {/* Full-bleed atmospheric gradient canvas bleeding to y=0 */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(253,38,122,0.42),rgba(255,96,54,0.18)_36%,rgba(14,15,19,0.96)_72%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[linear-gradient(180deg,rgba(14,15,19,0.35)_0%,rgba(14,15,19,0.15)_40%,rgba(14,15,19,0.92)_100%)]"
        aria-hidden="true"
      />

      {/* Subtle ambient depth cards visible on wide desktops */}
      <div
        className="pointer-events-none hidden lg:block fixed inset-0 overflow-hidden opacity-45"
        aria-hidden="true"
      >
        {BACKDROP_CARDS.map((card) => (
          <div
            key={card.name}
            style={{ transform: `rotate(${card.rotate})` }}
            className={cn(
              "absolute w-[210px] aspect-[3/4] rounded-[20px] bg-gradient-to-br p-5 flex flex-col justify-end shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-white/15 blur-[0.5px]",
              card.gradient,
              card.offset
            )}
          >
            <div className="w-full h-full absolute inset-0 rounded-[20px] bg-gradient-to-t from-black/55 via-transparent to-white/10" />
            <div className="relative z-10">
              <p className="text-[19px] font-bold tracking-[-0.02em]">
                {card.name}
              </p>
              <p className="text-[13px] text-white/80">{card.city}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Borderless single-line top navigation */}
      <header className="relative z-20 h-[76px] px-6 md:px-12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <TinderFlame variant="white" className="w-7 h-8" />
          <span className="text-[26px] font-extrabold tracking-[-0.04em] leading-none">
            tinder
          </span>
        </div>

        <nav className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openModal("signin")}
            className="px-5 py-2.5 rounded-full bg-white text-[#21262E] text-[14px] font-bold hover:bg-[#F0F2F4] transition-colors duration-150 cursor-pointer"
          >
            Log in
          </button>
        </nav>
      </header>

      {/* Bold centered full-width hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <motion.div
          className="max-w-[780px] mx-auto flex flex-col items-center"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-[clamp(3.25rem,8vw,6.75rem)] font-extrabold tracking-[-0.045em] leading-[0.94] text-white">
            Start something epic.
          </h1>
          <p className="mt-5 max-w-[460px] text-[17px] text-white/80 leading-relaxed">
            Discover people nearby, match in real time, and spark conversations that go somewhere.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDemo}
              disabled={busy}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-tinder-gradient text-white text-[16px] font-bold shadow-[0_12px_32px_rgba(253,38,122,0.42)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 transition-[transform,filter,opacity] duration-150 cursor-pointer"
            >
              {demoSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              <span>Continue as Demo User</span>
              {!demoSubmitting && <ArrowRight className="w-4.5 h-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => openModal("signup")}
              disabled={busy}
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white text-[16px] font-bold transition-colors duration-150 cursor-pointer"
            >
              Create account
            </button>
          </div>

          {displayedError && !modalOpen && (
            <p
              className="mt-5 px-4 py-2 rounded-full bg-nope/20 border border-nope/40 text-[#FFD0D5] text-[13px] font-medium"
              role="alert"
            >
              {displayedError}
            </p>
          )}
        </motion.div>
      </main>

      {/* Sign In / Sign Up Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <motion.div
              className="w-full max-w-[430px] rounded-2xl bg-card text-ink shadow-elevated border border-line overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative px-7 pt-7 pb-4 text-center">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-hover transition-colors duration-150 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <TinderFlame className="w-8 h-9 mx-auto mb-3" />
                <h2
                  id="auth-modal-title"
                  className="text-[22px] font-extrabold tracking-[-0.02em] text-ink"
                >
                  {mode === "signin" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-1.5 text-[14px] text-ink-muted">
                  {mode === "signin"
                    ? "Log in to see your matches and messages."
                    : "Join to start discovering people near you."}
                </p>
              </div>

              {/* Segmented Sign In / Sign Up tabs */}
              <div className="mx-7 mb-5 p-1 rounded-full bg-subtle flex items-center">
                {(["signin", "signup"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setMode(tab);
                      setLocalError(null);
                      onClearError?.();
                    }}
                    className={cn(
                      "flex-1 py-2 rounded-full text-[13px] font-bold transition-colors duration-150 cursor-pointer",
                      mode === tab
                        ? "bg-card text-ink shadow-sm"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {tab === "signin" ? "Sign in" : "Sign up"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="px-7 pb-7 space-y-4">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-[13px] font-semibold text-ink-secondary mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full h-11 px-4 rounded-xl bg-subtle border border-line text-[15px] text-ink placeholder:text-ink-muted focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-[13px] font-semibold text-ink-secondary mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signin" ? "Enter your password" : "Min 6 characters"
                    }
                    required
                    minLength={6}
                    className="w-full h-11 px-4 rounded-xl bg-subtle border border-line text-[15px] text-ink placeholder:text-ink-muted focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                  />
                </div>

                {displayedError && (
                  <p
                    className="text-[13px] font-medium text-nope bg-nope/10 px-3.5 py-2.5 rounded-xl"
                    role="alert"
                  >
                    {displayedError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-12 rounded-full bg-tinder-gradient text-white text-[15px] font-bold flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-70 transition-[filter,opacity] duration-150 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4.5 h-4.5 animate-spin" />}
                  {mode === "signin" ? "Sign in" : "Continue"}
                </button>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-line" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-card px-3 text-[12px] text-ink-muted">
                      or jump right in
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={busy}
                  className="w-full h-11 rounded-full border border-line-strong text-ink text-[14px] font-bold flex items-center justify-center gap-2 hover:bg-hover disabled:opacity-70 transition-colors duration-150 cursor-pointer"
                >
                  {demoSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-tinder-pink" />
                  )}
                  Continue as Demo User
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
