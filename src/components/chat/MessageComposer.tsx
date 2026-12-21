"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizontal, Smile, Sparkles } from "lucide-react";
import { GIF_PACK, ICEBREAKER_CHIPS } from "@/lib/constants";
import type { MessageKind } from "@/types";
import { cn } from "@/lib/utils";

const DATING_EMOJIS = [
  "😊",
  "😂",
  "😍",
  "🥰",
  "😘",
  "😉",
  "😏",
  "🤩",
  "😎",
  "🤗",
  "🤔",
  "🙈",
  "🔥",
  "✨",
  "❤️",
  "💖",
  "💕",
  "💫",
  "🎉",
  "🥂",
  "🍷",
  "☕",
  "🌮",
  "🍕",
  "🎵",
  "✈️",
  "🐶",
  "🙌",
  "👋",
  "💯",
];

export interface MessageComposerProps {
  disabled?: boolean;
  sending?: boolean;
  showIcebreakers?: boolean;
  matchName: string;
  onSend: (
    body: string,
    kind?: MessageKind,
    mediaUrl?: string | null
  ) => Promise<unknown> | void;
}

export function MessageComposer({
  disabled = false,
  sending = false,
  showIcebreakers = false,
  matchName,
  onSend,
}: MessageComposerProps) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [gifOpen, setGifOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const popoversRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoversRef.current &&
        !popoversRef.current.contains(event.target as Node)
      ) {
        setEmojiOpen(false);
        setGifOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEmojiOpen(false);
        setGifOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Auto-resize textarea smoothly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const canSend = text.trim().length > 0 && !disabled && !sending;

  async function submitText() {
    const trimmed = text.trim();
    if (!trimmed || disabled || sending) return;
    setText("");
    setEmojiOpen(false);
    setGifOpen(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await onSend(trimmed, "text", null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitText();
    }
  }

  function handleInsertEmoji(emoji: string) {
    setText((prev) => `${prev}${emoji}`);
    textareaRef.current?.focus();
  }

  async function handleSelectSticker(label: string, svgDataUri: string) {
    setGifOpen(false);
    await onSend(label, "gif", svgDataUri);
  }

  async function handleIcebreaker(chip: string) {
    if (disabled || sending) return;
    await onSend(chip, "icebreaker", null);
  }

  return (
    <div
      ref={popoversRef}
      className="relative shrink-0 border-t border-[#E8EBEE] bg-white px-4 pb-4 pt-3 dark:border-[#21262E] dark:bg-[#000000] sm:px-5"
    >
      {/* Quick icebreaker starters when thread is empty */}
      {showIcebreakers && (
        <div className="mb-3">
          <div className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-[#656E7B] dark:text-[#939BA7]">
            <Sparkles className="h-3.5 w-3.5 text-[#D91B60] dark:text-[#FF6B9E]" />
            <span>Quick openers</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ICEBREAKER_CHIPS.slice(0, 4).map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={disabled || sending}
                onClick={() => void handleIcebreaker(chip)}
                className="max-w-full rounded-full border border-[#E8EBEE] bg-[#F8F9FA] px-3.5 py-1.5 text-left text-[13px] font-medium text-[#21262E] transition-colors duration-150 hover:border-[#FD267A]/50 hover:bg-[#FD267A]/[0.06] hover:text-[#B8144E] disabled:opacity-50 dark:border-[#2A3038] dark:bg-[#111418] dark:text-[#F0F2F4] dark:hover:border-[#FD267A]/60 dark:hover:bg-[#FD267A]/15 dark:hover:text-[#FF85B0]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Emoji picker popover */}
      {emojiOpen && (
        <div
          role="dialog"
          aria-label="Emoji picker"
          className="absolute bottom-[calc(100%-4px)] left-4 z-30 mb-2 w-72 rounded-2xl border border-[#E8EBEE] bg-white p-3 shadow-[0_14px_38px_rgba(17,20,24,0.16)] dark:border-[#2A3038] dark:bg-[#111418] dark:shadow-[0_14px_38px_rgba(0,0,0,0.65)] sm:left-5"
        >
          <p className="mb-2 px-1 text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
            Popular emojis
          </p>
          <div className="grid grid-cols-6 gap-1">
            {DATING_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleInsertEmoji(emoji)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[21px] transition-colors duration-150 hover:bg-[#F0F2F4] focus-visible:outline-2 focus-visible:outline-[#FD267A] dark:hover:bg-[#1F242C]"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GIF / Sticker picker popover */}
      {gifOpen && (
        <div
          role="dialog"
          aria-label="Stickers and reactions"
          className="absolute bottom-[calc(100%-4px)] left-4 z-30 mb-2 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E8EBEE] bg-white p-3 shadow-[0_14px_38px_rgba(17,20,24,0.16)] dark:border-[#2A3038] dark:bg-[#111418] dark:shadow-[0_14px_38px_rgba(0,0,0,0.65)] sm:left-5"
        >
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[13px] font-semibold text-[#656E7B] dark:text-[#939BA7]">
              Reaction stickers
            </p>
            <span className="text-[13px] text-[#656E7B] dark:text-[#939BA7]">
              Tap to send
            </span>
          </div>
          <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
            {GIF_PACK.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                onClick={() =>
                  void handleSelectSticker(sticker.label, sticker.svgDataUri)
                }
                className="group overflow-hidden rounded-xl border border-transparent transition-transform duration-150 hover:scale-[1.02] hover:border-[#FD267A]/60 focus-visible:outline-2 focus-visible:outline-[#FD267A] motion-reduce:transition-none"
              >
                <img
                  src={sticker.svgDataUri}
                  alt={sticker.label}
                  className="block h-auto w-full rounded-xl object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Rounded pill composer */}
      <div className="flex items-end gap-2 rounded-[28px] border border-[#D4D8DE] bg-[#F8F9FA] p-1.5 pl-2 transition-colors duration-150 focus-within:border-[#FD267A] focus-within:bg-white dark:border-[#2C323B] dark:bg-[#111418] dark:focus-within:border-[#FD267A] dark:focus-within:bg-[#14181E]">
        <button
          type="button"
          onClick={() => {
            setGifOpen((prev) => !prev);
            setEmojiOpen(false);
          }}
          aria-label="Open reaction stickers"
          aria-expanded={gifOpen}
          className={cn(
            "flex h-9 shrink-0 items-center justify-center rounded-full px-3 text-[13px] font-bold tracking-tight transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#FD267A]",
            gifOpen
              ? "bg-[#FD267A] text-white"
              : "bg-[#21262E] text-white hover:bg-[#3A414C] dark:bg-[#F0F2F4] dark:text-[#111418] dark:hover:bg-white"
          )}
        >
          GIF
        </button>

        <button
          type="button"
          onClick={() => {
            setEmojiOpen((prev) => !prev);
            setGifOpen(false);
          }}
          aria-label="Open emoji picker"
          aria-expanded={emojiOpen}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#FD267A]",
            emojiOpen
              ? "bg-[#FD267A]/12 text-[#D91B60] dark:bg-[#FD267A]/20 dark:text-[#FF6B9E]"
              : "text-[#656E7B] hover:bg-[#E8EBEE] hover:text-[#21262E] dark:text-[#939BA7] dark:hover:bg-[#21262E] dark:hover:text-[#F0F2F4]"
          )}
        >
          <Smile className="h-5 w-5" />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${matchName}`}
          aria-label={`Message ${matchName}`}
          className="max-h-[120px] min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-[1.4] text-[#21262E] placeholder:text-[#656E7B] focus:outline-none disabled:opacity-50 dark:text-[#F0F2F4] dark:placeholder:text-[#939BA7]"
        />

        <button
          type="button"
          onClick={() => void submitText()}
          disabled={!canSend}
          aria-label="Send message"
          className={cn(
            "flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[linear-gradient(225deg,#FD267A_0%,#FF6036_100%)] px-4 text-[14px] font-semibold text-white transition-[opacity,transform] duration-150 motion-reduce:transition-none",
            canSend
              ? "hover:opacity-95 active:scale-95"
              : "cursor-not-allowed opacity-35"
          )}
        >
          <span>Send</span>
          <SendHorizontal className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
