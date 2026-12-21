import { NextResponse } from "next/server";
import { DEMO_USER_EMAIL } from "@/lib/constants";
import { tryCreateAdminClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { ensureProfileForUser, getEnrichedProfileById } from "@/lib/queries";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
    );
  }

  const email = process.env.DEMO_USER_EMAIL || DEMO_USER_EMAIL;
  const password = process.env.DEMO_USER_PASSWORD || "TinderDemo2026!";

  const supabase = await createClient();
  let { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // Optional fallback only when a service-role key is present (e.g. fresh local setup)
  if ((error || !data.user) && tryCreateAdminClient()) {
    const admin = tryCreateAdminClient()!;
    const { data: listData } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    const existing = listData?.users.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    if (existing) {
      await admin.auth.admin.updateUserById(existing.id, {
        password,
        email_confirm: true,
      });
    } else {
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: "Alex Rivera" },
      });
    }

    const retry = await supabase.auth.signInWithPassword({ email, password });
    data = retry.data;
    error = retry.error;
  }

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || "Demo sign-in failed." },
      { status: 401 }
    );
  }

  try {
    await ensureProfileForUser(supabase, data.user);
    const profile = await getEnrichedProfileById(supabase, data.user.id);
    return NextResponse.json({
      user: { id: data.user.id, email: data.user.email ?? null },
      profile,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load demo profile." },
      { status: 500 }
    );
  }
}
