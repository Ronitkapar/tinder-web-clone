import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const unmatchSchema = z
  .object({
    reason: z.string().max(240).optional(),
  })
  .optional();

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

  let reason: string | null = null;
  try {
    const raw = await request.text();
    if (raw) {
      const parsed = unmatchSchema.safeParse(JSON.parse(raw));
      if (parsed.success && parsed.data?.reason) {
        reason = parsed.data.reason;
      }
    }
  } catch {
    // Optional body
  }

  const { data: match, error: findErr } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();

  if (findErr) {
    return NextResponse.json({ error: findErr.message }, { status: 500 });
  }
  if (!match || (match.user_a !== user.id && match.user_b !== user.id)) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }

  const { error: updErr } = await supabase
    .from("matches")
    .update({ unmatched_at: new Date().toISOString() })
    .eq("id", matchId);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  const otherId = match.user_a === user.id ? match.user_b : match.user_a;
  await supabase.from("reports_and_blocks").insert({
    reporter_id: user.id,
    target_id: otherId,
    kind: "unmatch",
    reason,
  });

  return NextResponse.json({ ok: true });
}
