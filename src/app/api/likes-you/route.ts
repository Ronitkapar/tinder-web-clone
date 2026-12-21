import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureProfileForUser, getEnrichedLikesYou } from "@/lib/queries";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const viewer = await ensureProfileForUser(supabase, user);
    const profiles = await getEnrichedLikesYou(supabase, viewer);
    return NextResponse.json({ profiles });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load likes." },
      { status: 500 }
    );
  }
}
