import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reorderSchema = z.object({
  photoIds: z.array(z.string().uuid()).min(1).max(12),
});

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

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide an ordered list of photoIds." },
      { status: 400 }
    );
  }

  const { data: ownedPhotos, error: loadErr } = await supabase
    .from("profile_photos")
    .select("id")
    .eq("profile_id", user.id);

  if (loadErr) {
    return NextResponse.json({ error: loadErr.message }, { status: 500 });
  }

  const ownedSet = new Set((ownedPhotos ?? []).map((p) => p.id));
  const orderedIds = parsed.data.photoIds.filter((pid) => ownedSet.has(pid));
  const missingIds = (ownedPhotos ?? [])
    .map((p) => p.id)
    .filter((pid) => !orderedIds.includes(pid));
  const finalOrder = [...orderedIds, ...missingIds];

  await Promise.all(
    finalOrder.map((photoId, idx) =>
      supabase
        .from("profile_photos")
        .update({ position: idx, is_primary: idx === 0 })
        .eq("id", photoId)
        .eq("profile_id", user.id)
    )
  );

  const { data: updated, error: refErr } = await supabase
    .from("profile_photos")
    .select("*")
    .eq("profile_id", user.id)
    .order("position", { ascending: true });

  if (refErr) {
    return NextResponse.json({ error: refErr.message }, { status: 500 });
  }

  return NextResponse.json({ photos: updated ?? [] });
}
