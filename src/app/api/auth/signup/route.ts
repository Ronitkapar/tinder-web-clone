import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getEnrichedProfileById } from "@/lib/queries";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  display_name: z.string().trim().min(1).max(60),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender: z.string().trim().min(1).max(32),
  interested_in: z.string().trim().min(1).max(32).optional(),
  city: z.string().trim().max(80).optional(),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid signup payload." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { display_name: input.display_name },
    },
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || "Could not create account." },
      { status: 400 }
    );
  }

  // Upsert profile row immediately if session exists
  if (data.session) {
    const { error: profileErr } = await supabase.from("profiles").upsert(
      {
        id: data.user.id,
        email: data.user.email ?? input.email,
        display_name: input.display_name,
        birth_date: input.birth_date,
        gender: input.gender,
        interested_in: input.interested_in ?? "everyone",
        city: input.city ?? "San Francisco",
        latitude: 37.7749,
        longitude: -122.4194,
        bio: "",
        interests: [],
        prompts: [],
        explore_tags: [],
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      return NextResponse.json(
        { error: profileErr.message },
        { status: 500 }
      );
    }

    const profile = await getEnrichedProfileById(supabase, data.user.id);
    return NextResponse.json(
      {
        user: { id: data.user.id, email: data.user.email ?? null },
        profile,
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    {
      error:
        "Account created! Please confirm your email address before signing in.",
    },
    { status: 202 }
  );
}
