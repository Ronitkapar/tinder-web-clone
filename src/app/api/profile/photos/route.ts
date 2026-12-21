import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);
const MAX_BYTES = 6 * 1024 * 1024;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart FormData with a file field." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, or GIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 6 MB or smaller." },
      { status: 400 }
    );
  }

  const { data: existingPhotos } = await supabase
    .from("profile_photos")
    .select("id, position")
    .eq("profile_id", user.id)
    .order("position", { ascending: false });

  if ((existingPhotos?.length ?? 0) >= 9) {
    return NextResponse.json(
      { error: "You can upload up to 9 photos." },
      { status: 400 }
    );
  }

  const nextPosition =
    existingPhotos && existingPhotos.length > 0
      ? existingPhotos[0].position + 1
      : 0;
  const isPrimary = !existingPhotos || existingPhotos.length === 0;

  const storagePath = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();

  const { error: uploadErr } = await supabase.storage
    .from("profile-photos")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { error: `Photo upload failed: ${uploadErr.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("profile-photos").getPublicUrl(storagePath);

  const { data: inserted, error: insertErr } = await supabase
    .from("profile_photos")
    .insert({
      profile_id: user.id,
      url: publicUrl,
      storage_path: storagePath,
      position: nextPosition,
      is_primary: isPrimary,
    })
    .select("*")
    .single();

  if (insertErr || !inserted) {
    await supabase.storage.from("profile-photos").remove([storagePath]);
    return NextResponse.json(
      { error: insertErr?.message || "Failed to save photo record." },
      { status: 500 }
    );
  }

  return NextResponse.json({ photo: inserted }, { status: 201 });
}
