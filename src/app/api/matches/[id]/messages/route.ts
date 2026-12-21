import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getMessagesForMatch } from "@/lib/queries";

const messageSchema = z.object({
  body: z.string().trim().min(1).max(2000),
  kind: z.enum(["text", "gif", "icebreaker"]).default("text"),
  media_url: z.string().max(4000).nullable().optional(),
});

async function assertMatchParticipant(
  supabase: Awaited<ReturnType<typeof createClient>>,
  matchId: string,
  userId: string
) {
  const { data: match, error } = await supabase
    .from("matches")
    .select("id, user_a, user_b, unmatched_at")
    .eq("id", matchId)
    .maybeSingle();

  if (error || !match) return null;
  if (match.user_a !== userId && match.user_b !== userId) return null;
  return match;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: matchId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const match = await assertMatchParticipant(supabase, matchId, user.id);
  if (!match) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }

  try {
    const messages = await getMessagesForMatch(supabase, matchId);
    return NextResponse.json({ messages });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load messages." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: matchId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const match = await assertMatchParticipant(supabase, matchId, user.id);
  if (!match) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }
  if (match.unmatched_at) {
    return NextResponse.json(
      { error: "Cannot message an unmatched conversation." },
      { status: 400 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = messageSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid message." },
      { status: 400 }
    );
  }

  const { data: message, error: insErr } = await supabase
    .from("messages")
    .insert({
      match_id: matchId,
      sender_id: user.id,
      body: parsed.data.body,
      kind: parsed.data.kind,
      media_url: parsed.data.media_url ?? null,
    })
    .select("*")
    .single();

  if (insErr || !message) {
    return NextResponse.json(
      { error: insErr?.message || "Failed to send message." },
      { status: 500 }
    );
  }

  return NextResponse.json({ message }, { status: 201 });
}
