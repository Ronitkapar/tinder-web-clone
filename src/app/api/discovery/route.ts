import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureProfileForUser, getEnrichedDiscoveryFeed } from "@/lib/queries";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const exploreTag = url.searchParams.get("exploreTag");
  const limitParam = Number(url.searchParams.get("limit") || "25");
  const limit = Number.isFinite(limitParam) ? limitParam : 25;

  try {
    const viewer = await ensureProfileForUser(supabase, user);
    const profiles = await getEnrichedDiscoveryFeed(
      supabase,
      viewer,
      limit,
      exploreTag
    );
    return NextResponse.json({ profiles });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load discovery." },
      { status: 500 }
    );
  }
}
