import { NextRequest, NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getMeSummary } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const isOptional = request.nextUrl.searchParams.get("optional") === "1";

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    if (isOptional) {
      return NextResponse.json({
        profile: null,
        likes_you_count: 0,
        unread_count: 0,
      });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await getMeSummary(supabase, user);
    return NextResponse.json(summary);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch profile." },
      { status: 500 }
    );
  }
}
