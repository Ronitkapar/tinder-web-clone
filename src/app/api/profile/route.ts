import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getEnrichedProfileById } from "@/lib/queries";

const promptSchema = z.object({
  question: z.string().trim().min(1).max(120),
  answer: z.string().trim().min(1).max(300),
});

const patchProfileSchema = z
  .object({
    display_name: z.string().trim().min(1).max(60).optional(),
    birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    gender: z.string().trim().min(1).max(32).optional(),
    interested_in: z.string().trim().min(1).max(32).optional(),
    bio: z.string().max(600).optional(),
    job_title: z.string().max(80).nullable().optional(),
    company: z.string().max(80).nullable().optional(),
    school: z.string().max(80).nullable().optional(),
    city: z.string().max(80).nullable().optional(),
    height_cm: z.number().int().min(120).max(240).nullable().optional(),
    zodiac: z.string().max(32).nullable().optional(),
    drinking: z.string().max(64).nullable().optional(),
    smoking: z.string().max(64).nullable().optional(),
    workout: z.string().max(64).nullable().optional(),
    looking_for: z.string().max(64).nullable().optional(),
    anthem_title: z.string().max(120).nullable().optional(),
    anthem_artist: z.string().max(120).nullable().optional(),
    anthem_cover_url: z.string().max(500).nullable().optional(),
    interests: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
    prompts: z.array(promptSchema).max(5).optional(),
    show_read_receipts: z.boolean().optional(),
    global_mode: z.boolean().optional(),
    min_age: z.number().int().min(18).max(99).optional(),
    max_age: z.number().int().min(18).max(99).optional(),
    max_distance_km: z.number().int().min(1).max(500).optional(),
    explore_tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
  })
  .refine(
    (data) =>
      data.min_age === undefined ||
      data.max_age === undefined ||
      data.min_age <= data.max_age,
    { message: "min_age cannot exceed max_age" }
  );

export async function PATCH(request: Request) {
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

  const parsed = patchProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile update." },
      { status: 400 }
    );
  }

  const updates = {
    ...parsed.data,
    last_active_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  try {
    const profile = await getEnrichedProfileById(supabase, user.id);
    return NextResponse.json({ profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to reload profile." },
      { status: 500 }
    );
  }
}
