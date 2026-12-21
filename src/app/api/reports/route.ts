import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reportSchema = z.object({
  targetId: z.string().uuid(),
  kind: z.enum(["report", "block"]),
  reason: z.string().max(400).optional(),
});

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

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid report payload." },
      { status: 400 }
    );
  }

  if (parsed.data.targetId === user.id) {
    return NextResponse.json(
      { error: "Cannot report yourself." },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("reports_and_blocks").insert({
    reporter_id: user.id,
    target_id: parsed.data.targetId,
    kind: parsed.data.kind,
    reason: parsed.data.reason ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // If blocking, also soft-unmatch any active match between these users
  if (parsed.data.kind === "block") {
    const userA = user.id < parsed.data.targetId ? user.id : parsed.data.targetId;
    const userB = user.id < parsed.data.targetId ? parsed.data.targetId : user.id;
    await supabase
      .from("matches")
      .update({ unmatched_at: new Date().toISOString() })
      .eq("user_a", userA)
      .eq("user_b", userB)
      .is("unmatched_at", null);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
