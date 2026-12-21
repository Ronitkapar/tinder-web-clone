"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Message } from "@/types";

export type RealtimeMatchEventType =
  | "match_insert"
  | "match_update"
  | "message_insert"
  | "message_update";

export interface RealtimeMatchEvent {
  type: RealtimeMatchEventType;
  matchId?: string;
  message?: Message;
  raw?: Record<string, unknown>;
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

/**
 * Subscribes to Supabase Realtime postgres_changes on `matches` and `messages`
 * so new matches and incoming message previews update live without refreshing.
 */
export function useRealtimeMatches(
  currentUserId: string | null | undefined,
  onEvent?: (event: RealtimeMatchEvent) => void
): { connected: boolean } {
  const [connectedForUser, setConnectedForUser] = useState<string | null>(null);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!currentUserId || !isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    const channelName = `realtime-matches-${currentUserId}`;
    let channel: RealtimeChannel | null = null;

    channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "matches",
        },
        (payload) => {
          const row = payload.new as Record<string, unknown> | undefined;
          if (!row) return;
          if (row.user_a !== currentUserId && row.user_b !== currentUserId) {
            return;
          }
          onEventRef.current?.({
            type: "match_insert",
            matchId: typeof row.id === "string" ? row.id : undefined,
            raw: row,
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "matches",
        },
        (payload) => {
          const row = payload.new as Record<string, unknown> | undefined;
          if (!row) return;
          if (row.user_a !== currentUserId && row.user_b !== currentUserId) {
            return;
          }
          onEventRef.current?.({
            type: "match_update",
            matchId: typeof row.id === "string" ? row.id : undefined,
            raw: row,
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const row = payload.new;
          if (!isMessageLike(row)) return;
          onEventRef.current?.({
            type: "message_insert",
            matchId: row.match_id,
            message: row,
            raw: payload.new as Record<string, unknown>,
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const row = payload.new;
          if (!isMessageLike(row)) return;
          onEventRef.current?.({
            type: "message_update",
            matchId: row.match_id,
            message: row,
            raw: payload.new as Record<string, unknown>,
          });
        }
      )
      .subscribe((status) => {
        setConnectedForUser(status === "SUBSCRIBED" ? currentUserId : null);
      });

    return () => {
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [currentUserId]);

  const connected =
    Boolean(currentUserId) &&
    isSupabaseConfigured() &&
    connectedForUser === currentUserId;

  return { connected };
}
