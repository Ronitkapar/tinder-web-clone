import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ensureProfileForUser, getEnrichedMatchById } from "@/lib/queries";
import type { Swipe } from "@/types";

const swipeSchema = z.object({
  targetId: z.string().uuid(),
  action: z.enum(["like", "nope", "superlike"]),
});

interface RpcSwipeResponse {
  matched: boolean;
  match_id: string | null;
  swipe: Swipe;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = swipeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid swipe payload." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("record_swipe", {
    p_target_id: parsed.data.targetId,
    p_action: parsed.data.action,
  });

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to record swipe." },
      { status: 400 }
    );
  }

  const payload = data as unknown as RpcSwipeResponse;
  let match = null;

  if (payload.matched && payload.match_id) {
    try {
      const viewer = await ensureProfileForUser(supabase, user);
      match = await getEnrichedMatchById(supabase, viewer, payload.match_id);
    } catch {
      match = null;
    }
  }

  return NextResponse.json({
    matched: Boolean(payload.matched),
    match,
    swipe: payload.swipe,
  });
}
