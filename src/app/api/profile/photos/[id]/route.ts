import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: photo, error: findErr } = await supabase
    .from("profile_photos")
    .select("*")
    .eq("id", id)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (findErr) {
    return NextResponse.json({ error: findErr.message }, { status: 500 });
  }
  if (!photo) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }

  const { error: delErr } = await supabase
    .from("profile_photos")
    .delete()
    .eq("id", id)
    .eq("profile_id", user.id);

  if (delErr) {
    return NextResponse.json({ error: delErr.message }, { status: 500 });
  }

  if (photo.storage_path) {
    await supabase.storage.from("profile-photos").remove([photo.storage_path]);
  }

  // Re-normalize remaining positions and ensure one primary photo
  const { data: remaining } = await supabase
    .from("profile_photos")
    .select("id")
    .eq("profile_id", user.id)
    .order("position", { ascending: true });

  if (remaining && remaining.length > 0) {
    await Promise.all(
      remaining.map((row, idx) =>
        supabase
          .from("profile_photos")
          .update({ position: idx, is_primary: idx === 0 })
          .eq("id", row.id)
          .eq("profile_id", user.id)
      )
    );
  }

  return NextResponse.json({ ok: true });
}
