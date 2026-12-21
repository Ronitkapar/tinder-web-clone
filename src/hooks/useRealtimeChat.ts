"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Message, MessageKind } from "@/types";

export interface UseRealtimeChatOptions {
  onMessageReceived?: (message: Message) => void;
  onMessageSent?: (message: Message) => void;
  autoMarkRead?: boolean;
}

export interface UseRealtimeChatResult {
  messages: Message[];
  loading: boolean;
  sending: boolean;
  error: string | null;
  connected: boolean;
  sendMessage: (
    body: string,
    kind?: MessageKind,
    mediaUrl?: string | null
  ) => Promise<Message | null>;
  retryLoad: () => void;
  markAsRead: () => Promise<void>;
}

function isMessageLike(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const rec = value as Record<string, unknown>;
  return (
    typeof rec.id === "string" &&
    typeof rec.match_id === "string" &&
    typeof rec.sender_id === "string" &&
    typeof rec.body === "string" &&
    typeof rec.created_at === "string"
  );
}

function sortMessages(list: Message[]): Message[] {
  return [...list].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}

function mergeMessage(prev: Message[], incoming: Message): Message[] {
  const existingIdx = prev.findIndex((m) => m.id === incoming.id);
  if (existingIdx !== -1) {
    const next = [...prev];
    next[existingIdx] = { ...next[existingIdx], ...incoming };
    return sortMessages(next);
  }

  // Deduplicate an optimistic temp message matching same sender, body, kind, and close timestamp
  const incomingTime = new Date(incoming.created_at).getTime();
  const optimisticIdx = prev.findIndex((m) => {
    if (!m.id.startsWith("optimistic-")) return false;
    if (m.sender_id !== incoming.sender_id) return false;
    if (m.kind !== incoming.kind) return false;
    if (m.body !== incoming.body) return false;
    const diff = Math.abs(new Date(m.created_at).getTime() - incomingTime);
    return diff < 15_000;
  });

  if (optimisticIdx !== -1) {
    const next = [...prev];
    next[optimisticIdx] = incoming;
    return sortMessages(next);
  }

  return sortMessages([...prev, incoming]);
}

function parseMessagesResponse(payload: unknown): Message[] {
  if (Array.isArray(payload)) {
    return payload.filter(isMessageLike);
  }
  if (payload && typeof payload === "object") {
    const rec = payload as Record<string, unknown>;
    if (Array.isArray(rec.messages)) {
      return rec.messages.filter(isMessageLike);
    }
    if (Array.isArray(rec.data)) {
      return rec.data.filter(isMessageLike);
    }
  }
  return [];
}

function parseSingleMessageResponse(payload: unknown): Message | null {
  if (isMessageLike(payload)) return payload;
  if (payload && typeof payload === "object") {
    const rec = payload as Record<string, unknown>;
    if (isMessageLike(rec.message)) return rec.message;
    if (isMessageLike(rec.data)) return rec.data;
  }
  return null;
}

export function useRealtimeChat(
  matchId: string | null,
  currentUserId: string | null | undefined,
  options: UseRealtimeChatOptions = {}
): UseRealtimeChatResult {
  const { onMessageReceived, onMessageSent, autoMarkRead = true } = options;

  const [messages, setMessages] = useState<Message[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [sending, setSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedForMatch, setConnectedForMatch] = useState<string | null>(
    null
  );
  const [reloadTick, setReloadTick] = useState<number>(0);

  const onMessageReceivedRef = useRef(onMessageReceived);
  const onMessageSentRef = useRef(onMessageSent);
  const activeMatchRef = useRef<string | null>(matchId);
  const markReadInFlightRef = useRef<boolean>(false);

  useEffect(() => {
    onMessageReceivedRef.current = onMessageReceived;
  }, [onMessageReceived]);

  useEffect(() => {
    onMessageSentRef.current = onMessageSent;
  }, [onMessageSent]);

  useEffect(() => {
    activeMatchRef.current = matchId;
  }, [matchId]);

  const markAsRead = useCallback(async () => {
    if (!matchId || !currentUserId || markReadInFlightRef.current) return;
    markReadInFlightRef.current = true;
    try {
      const res = await fetch(
        `/api/matches/${encodeURIComponent(matchId)}/read`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      if (res.ok && activeMatchRef.current === matchId) {
        const nowIso = new Date().toISOString();
        setMessages((prev) =>
          prev.map((m) =>
            m.sender_id !== currentUserId && !m.read_at
              ? { ...m, read_at: nowIso }
              : m
          )
        );
      }
    } catch {
      // Non-critical read-receipt update; swallow silently
    } finally {
      markReadInFlightRef.current = false;
    }
  }, [matchId, currentUserId]);

  const requestKey = matchId ? `${matchId}:${reloadTick}` : null;

  // Initial load for current match
  useEffect(() => {
    if (!matchId || !requestKey) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `/api/matches/${encodeURIComponent(matchId)}/messages`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          let message = "Could not load conversation.";
          try {
            const parsed = JSON.parse(text) as { error?: string };
            if (parsed.error) message = parsed.error;
          } catch {
            // keep default message
          }
          if (!cancelled) {
            setError(message);
            setMessages([]);
            setLoadedKey(requestKey);
          }
          return;
        }

        const payload: unknown = await res.json();
        const loaded = sortMessages(parseMessagesResponse(payload));
        if (!cancelled) {
          setError(null);
          setMessages(loaded);
          setLoadedKey(requestKey);
          const hasUnreadIncoming =
            Boolean(currentUserId) &&
            loaded.some((m) => m.sender_id !== currentUserId && !m.read_at);
          if (autoMarkRead && hasUnreadIncoming) {
            void markAsRead();
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (!cancelled) {
          setError("Unable to reach the chat server. Please try again.");
          setLoadedKey(requestKey);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [matchId, requestKey, currentUserId, autoMarkRead, markAsRead]);

  // Supabase Realtime subscription scoped to active matchId
  useEffect(() => {
    if (!matchId || !isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    const channelName = `chat-messages-${matchId}`;
    let channel: RealtimeChannel | null = null;

    channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          const row = payload.new;
          if (!isMessageLike(row)) return;
          setMessages((prev) => mergeMessage(prev, row));
          if (currentUserId && row.sender_id !== currentUserId) {
            onMessageReceivedRef.current?.(row);
            if (autoMarkRead) {
              void markAsRead();
            }
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          const row = payload.new;
          if (!isMessageLike(row)) return;
          setMessages((prev) => mergeMessage(prev, row));
        }
      )
      .subscribe((status) => {
        setConnectedForMatch(status === "SUBSCRIBED" ? matchId : null);
      });

    return () => {
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [matchId, currentUserId, autoMarkRead, markAsRead]);

  const sendMessage = useCallback(
    async (
      body: string,
      kind: MessageKind = "text",
      mediaUrl?: string | null
    ): Promise<Message | null> => {
      const trimmed = body.trim();
      if (!matchId || !currentUserId) return null;
      if (!trimmed && !mediaUrl) return null;

      const optimisticId = `optimistic-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;
      const optimisticMessage: Message = {
        id: optimisticId,
        match_id: matchId,
        sender_id: currentUserId,
        body: trimmed,
        kind,
        media_url: mediaUrl ?? null,
        created_at: new Date().toISOString(),
        read_at: null,
      };

      setSending(true);
      setError(null);
      setMessages((prev) => [...prev, optimisticMessage]);

      try {
        const res = await fetch(
          `/api/matches/${encodeURIComponent(matchId)}/messages`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              body: trimmed,
              kind,
              media_url: mediaUrl ?? null,
            }),
          }
        );

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          let errMsg = "Failed to send message.";
          try {
            const parsed = JSON.parse(text) as { error?: string };
            if (parsed.error) errMsg = parsed.error;
          } catch {
            // keep default error
          }
          setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
          setError(errMsg);
          return null;
        }

        const payload: unknown = await res.json();
        const serverMessage = parseSingleMessageResponse(payload);

        if (serverMessage) {
          setMessages((prev) => {
            const withoutOptimistic = prev.filter((m) => m.id !== optimisticId);
            return mergeMessage(withoutOptimistic, serverMessage);
          });
          onMessageSentRef.current?.(serverMessage);
          return serverMessage;
        }

        return optimisticMessage;
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        setError("Message failed to send. Check your connection.");
        return null;
      } finally {
        setSending(false);
      }
    },
    [matchId, currentUserId]
  );

  const retryLoad = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  const visibleMessages = matchId
    ? messages.filter((m) => m.match_id === matchId)
    : [];
  const loading = Boolean(matchId && requestKey && loadedKey !== requestKey);
  const connected =
    Boolean(matchId) &&
    isSupabaseConfigured() &&
    connectedForMatch === matchId;

  return {
    messages: visibleMessages,
    loading,
    sending,
    error: matchId ? error : null,
    connected,
    sendMessage,
    retryLoad,
    markAsRead,
  };
}
