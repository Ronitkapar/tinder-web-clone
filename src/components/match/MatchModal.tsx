"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Heart, Send, Sparkles, X } from "lucide-react";
import type { Match, Profile } from "@/types";
import { getPrimaryPhotoUrl, cn } from "@/lib/utils";

export interface MatchModalProps {
  match: Match | null;
  currentUser: Profile | null;
  open?: boolean;
  isOpen?: boolean;
  workMode?: boolean;
  onClose: () => void;
  onSendMessage: (matchId: string, body: string) => Promise<void> | void;
}

const PARTICLES = [
  { id: 1, x: -165, y: -135, rotate: -25, delay: 0.05, color: "#FD267A", size: 12, kind: "heart" },
  { id: 2, x: 155, y: -145, rotate: 22, delay: 0.08, color: "#FF6036", size: 14, kind: "spark" },
  { id: 3, x: -195, y: -20, rotate: -40, delay: 0.12, color: "#FFD166", size: 10, kind: "dot" },
  { id: 4, x: 195, y: -15, rotate: 36, delay: 0.1, color: "#21B8FF", size: 11, kind: "heart" },
  { id: 5, x: -130, y: 125, rotate: -18, delay: 0.16, color: "#21D07C", size: 9, kind: "dot" },
  { id: 6, x: 140, y: 115, rotate: 28, delay: 0.14, color: "#FD267A", size: 13, kind: "spark" },
  { id: 7, x: -55, y: -180, rotate: 12, delay: 0.04, color: "#FF9F1C", size: 11, kind: "dot" },
  { id: 8, x: 65, y: -175, rotate: -15, delay: 0.09, color: "#FF4D8D", size: 14, kind: "heart" },
  { id: 9, x: -175, y: 65, rotate: 45, delay: 0.18, color: "#9B51E0", size: 10, kind: "spark" },
  { id: 10, x: 180, y: 60, rotate: -30, delay: 0.2, color: "#FFD166", size: 12, kind: "dot" },
] as const;

export function MatchModal({
  match,
  currentUser,
  open,
  isOpen,
  workMode = false,
  onClose,
  onSendMessage,
}: MatchModalProps) {
  const modalVisible = Boolean(isOpen ?? open);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!modalVisible) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 260);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMessage("");
        setSending(false);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalVisible, onClose]);

  const handleClose = () => {
    setMessage("");
    setSending(false);
    onClose();
  };

  const other = match?.other_profile;
  const userPhoto = getPrimaryPhotoUrl(currentUser);
  const otherPhoto = getPrimaryPhotoUrl(other);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match || !message.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(match.id, message.trim());
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {modalVisible && match && other && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0E14]/82 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-modal-title"
          onClick={handleClose}
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(253,38,122,0.28)_0%,rgba(255,96,54,0.12)_32%,transparent_66%)]"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[440px] flex-col items-center rounded-[24px] border border-white/15 bg-[#151820]/90 px-6 pb-7 pt-9 text-center text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close match dialog"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-[background-color,color] duration-150 hover:bg-white/20 hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Burst particles */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[34%] h-0 w-0"
              >
                {PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      scale: [0, 1.15, 0.95],
                      opacity: [0, 1, 0],
                      rotate: p.rotate,
                    }}
                    transition={{
                      duration: 1.35,
                      delay: p.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ color: p.color }}
                  >
                    {p.kind === "heart" ? (
                      <Heart
                        style={{ width: p.size + 4, height: p.size + 4 }}
                        fill="currentColor"
                      />
                    ) : p.kind === "spark" ? (
                      <Sparkles
                        style={{ width: p.size + 4, height: p.size + 4 }}
                      />
                    ) : (
                      <span
                        className="block rounded-full"
                        style={{
                          width: p.size,
                          height: p.size,
                          backgroundColor: p.color,
                        }}
                      />
                    )}
                  </motion.span>
                ))}
              </div>
            )}

            {/* Signature Heading */}
            <motion.h2
              id="match-modal-title"
              initial={prefersReducedMotion ? { opacity: 1 } : { scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 290, damping: 18, delay: 0.05 }}
              className="bg-[linear-gradient(110deg,#FFFFFF_15%,#FF8FB1_52%,#FF6036_92%)] bg-clip-text text-[42px] font-extrabold italic leading-none tracking-[-0.03em] text-transparent drop-shadow-[0_4px_24px_rgba(253,38,122,0.45)] sm:text-[48px]"
            >
              It&apos;s a Match!
            </motion.h2>
            <p className="mt-2.5 text-[15px] text-white/85">
              You and <span className="font-semibold text-white">{other.display_name}</span> liked each other.
            </p>

            {/* Overlapping Avatars */}
            <div className="relative my-8 flex h-32 items-center justify-center">
              <motion.div
                initial={prefersReducedMotion ? { x: 0 } : { x: -46, rotate: -10, opacity: 0 }}
                animate={{ x: 0, rotate: -4, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.08 }}
                className="relative z-10 -mr-5 h-28 w-28 overflow-hidden rounded-full border-[3.5px] border-white bg-[#21262E] shadow-[0_14px_34px_rgba(0,0,0,0.45)] sm:h-[120px] sm:w-[120px]"
              >
                {userPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={userPhoto}
                    alt={currentUser?.display_name || "You"}
                    className={cn(
                      "h-full w-full object-cover object-top",
                      workMode && "blur-md"
                    )}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FD267A] to-[#FF6036] text-3xl font-bold">
                    {(currentUser?.display_name || "Y").slice(0, 1).toUpperCase()}
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? { scale: 1 } : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 16, delay: 0.2 }}
                className="relative z-30 flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#151820] bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] text-white shadow-[0_6px_18px_rgba(253,38,122,0.5)]"
              >
                <Heart className="h-5 w-5" fill="currentColor" />
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? { x: 0 } : { x: 46, rotate: 10, opacity: 0 }}
                animate={{ x: 0, rotate: 4, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.08 }}
                className="relative z-20 -ml-5 h-28 w-28 overflow-hidden rounded-full border-[3.5px] border-white bg-[#21262E] shadow-[0_14px_34px_rgba(0,0,0,0.45)] sm:h-[120px] sm:w-[120px]"
              >
                {otherPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={otherPhoto}
                    alt={other.display_name}
                    className={cn(
                      "h-full w-full object-cover object-top",
                      workMode && "blur-md"
                    )}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#21B8FF] to-[#9B51E0] text-3xl font-bold">
                    {other.display_name.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Instant message composer */}
            <form
              onSubmit={handleSubmit}
              className="flex w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1.5 pl-4 transition-[border-color,background-color] duration-150 focus-within:border-[#FD267A] focus-within:bg-white/[0.14]"
            >
              <input
                ref={inputRef}
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Say something nice to ${other.display_name}...`}
                className="min-w-0 flex-1 bg-transparent text-[14px] text-white placeholder:text-white/55 focus:outline-none"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={!message.trim() || sending}
                className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-4 text-[13px] font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{sending ? "Sending" : "Send"}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Keep Swiping */}
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 h-10 w-full cursor-pointer rounded-full border border-white/25 bg-transparent text-[14px] font-semibold text-white/90 transition-[background-color,border-color,color] duration-150 hover:border-white/50 hover:bg-white/10 hover:text-white"
            >
              Keep swiping
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
