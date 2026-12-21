import type { SupabaseClient, User } from "@supabase/supabase-js";
import type {
  Database,
  DatabaseProfilePrompt,
  Match,
  Message,
  MeSummary,
  Profile,
  ProfilePhoto,
} from "@/types";
import {
  calculateAge,
  calculateDistanceKm,
  computeSharedInterests,
} from "@/lib/utils";

type TypedSupabase = SupabaseClient<Database>;
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type PhotoRow = Database["public"]["Tables"]["profile_photos"]["Row"];
type MessageRow = Database["public"]["Tables"]["messages"]["Row"];

function mapPhoto(row: PhotoRow): ProfilePhoto {
  return {
    id: row.id,
    profile_id: row.profile_id,
    url: row.url,
    storage_path: row.storage_path,
    position: row.position,
    is_primary: row.is_primary,
    created_at: row.created_at,
  };
}

function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    match_id: row.match_id,
    sender_id: row.sender_id,
    body: row.body,
    kind: row.kind,
    media_url: row.media_url,
    created_at: row.created_at,
    read_at: row.read_at,
  };
}

function normalizePrompts(raw: unknown): DatabaseProfilePrompt[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { question: string; answer: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).question === "string" &&
        typeof (item as Record<string, unknown>).answer === "string"
    )
    .map((item) => ({ question: item.question, answer: item.answer }));
}

export function enrichProfile(
  row: ProfileRow,
  photos: ProfilePhoto[],
  viewer?: Pick<ProfileRow, "latitude" | "longitude" | "interests"> | null,
  extras?: { liked_you?: boolean; superliked_you?: boolean }
): Profile {
  const sortedPhotos = [...photos].sort((a, b) => a.position - b.position);
  const distance_km = viewer
    ? calculateDistanceKm(
        viewer.latitude,
        viewer.longitude,
        row.latitude,
        row.longitude
      )
    : null;
  const shared_interests = viewer
    ? computeSharedInterests(viewer.interests ?? [], row.interests ?? [])
    : [];

  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    birth_date: row.birth_date,
    age: calculateAge(row.birth_date),
    gender: row.gender,
    interested_in: row.interested_in,
    bio: row.bio,
    job_title: row.job_title,
    company: row.company,
    school: row.school,
    city: row.city,
    latitude: row.latitude,
    longitude: row.longitude,
    distance_km,
    height_cm: row.height_cm,
    zodiac: row.zodiac,
    drinking: row.drinking,
    smoking: row.smoking,
    workout: row.workout,
    looking_for: row.looking_for,
    anthem_title: row.anthem_title,
    anthem_artist: row.anthem_artist,
    anthem_cover_url: row.anthem_cover_url,
    interests: row.interests ?? [],
    prompts: normalizePrompts(row.prompts),
    verified: row.verified,
    is_demo: row.is_demo,
    last_active_at: row.last_active_at,
    show_read_receipts: row.show_read_receipts,
    global_mode: row.global_mode,
    min_age: row.min_age,
    max_age: row.max_age,
    max_distance_km: row.max_distance_km,
    explore_tags: row.explore_tags ?? [],
    photos: sortedPhotos,
    liked_you: extras?.liked_you ?? false,
    superliked_you: extras?.superliked_you ?? false,
    shared_interests,
  };
}

export async function getPhotosByProfileIds(
  supabase: TypedSupabase,
  profileIds: string[]
): Promise<Map<string, ProfilePhoto[]>> {
  const map = new Map<string, ProfilePhoto[]>();
  const uniqueIds = Array.from(new Set(profileIds.filter(Boolean)));
  if (uniqueIds.length === 0) return map;

  const { data, error } = await supabase
    .from("profile_photos")
    .select("*")
    .in("profile_id", uniqueIds)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(`Failed to load profile photos: ${error.message}`);
  }

  for (const row of data ?? []) {
    const existing = map.get(row.profile_id) ?? [];
    existing.push(mapPhoto(row));
    map.set(row.profile_id, existing);
  }
  return map;
}

export async function getProfileRowById(
  supabase: TypedSupabase,
  profileId: string
): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", profileId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }
  return data;
}

export async function getEnrichedProfileById(
  supabase: TypedSupabase,
  profileId: string,
  viewer?: ProfileRow | null
): Promise<Profile | null> {
  const row = await getProfileRowById(supabase, profileId);
  if (!row) return null;
  const photosMap = await getPhotosByProfileIds(supabase, [profileId]);
  return enrichProfile(row, photosMap.get(profileId) ?? [], viewer);
}

export async function ensureProfileForUser(
  supabase: TypedSupabase,
  user: User
): Promise<ProfileRow> {
  const existing = await getProfileRowById(supabase, user.id);
  if (existing) return existing;

  const displayName =
    (typeof user.user_metadata?.display_name === "string" &&
      user.user_metadata.display_name.trim()) ||
    user.email?.split("@")[0] ||
    "New Member";

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      email: user.email ?? null,
      display_name: displayName,
      birth_date: "1998-06-15",
      gender: "Non-binary",
      interested_in: "everyone",
      bio: "",
      city: "San Francisco",
      latitude: 37.7749,
      longitude: -122.4194,
      interests: [],
      prompts: [],
      explore_tags: [],
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to initialize profile: ${error?.message}`);
  }
  return data;
}

export async function getEnrichedDiscoveryFeed(
  supabase: TypedSupabase,
  viewer: ProfileRow,
  limit = 25,
  exploreTag?: string | null
): Promise<Profile[]> {
  const safeLimit = Math.max(1, Math.min(limit, 50));
  const cleanTag = exploreTag?.trim() ? exploreTag.trim() : null;

  const [feedRes, likesRes] = await Promise.all([
    supabase.rpc("get_discovery_feed", {
      p_limit: safeLimit,
      p_explore_tag: cleanTag,
    }),
    supabase.rpc("get_likes_you"),
  ]);

  if (feedRes.error) {
    throw new Error(`Discovery feed error: ${feedRes.error.message}`);
  }

  const rows = (feedRes.data ?? []) as ProfileRow[];
  const photosMap = await getPhotosByProfileIds(
    supabase,
    rows.map((r) => r.id)
  );

  const likesMap = new Map<string, string>();
  if (!likesRes.error && Array.isArray(likesRes.data)) {
    for (const item of likesRes.data) {
      likesMap.set(item.profile_id, item.action);
    }
  }

  return rows.map((row) => {
    const incomingAction = likesMap.get(row.id);
    return enrichProfile(row, photosMap.get(row.id) ?? [], viewer, {
      liked_you: incomingAction === "like" || incomingAction === "superlike",
      superliked_you: incomingAction === "superlike",
    });
  });
}

export async function getEnrichedLikesYou(
  supabase: TypedSupabase,
  viewer: ProfileRow
): Promise<Profile[]> {
  const { data: likes, error: likesErr } = await supabase.rpc("get_likes_you");
  if (likesErr) {
    throw new Error(`Likes you error: ${likesErr.message}`);
  }

  const likeRows = likes ?? [];
  if (likeRows.length === 0) return [];

  const profileIds = likeRows.map((l) => l.profile_id);
  const [profilesRes, photosMap] = await Promise.all([
    supabase.from("profiles").select("*").in("id", profileIds),
    getPhotosByProfileIds(supabase, profileIds),
  ]);

  if (profilesRes.error) {
    throw new Error(`Failed to fetch liker profiles: ${profilesRes.error.message}`);
  }

  const profileMap = new Map<string, ProfileRow>();
  for (const row of profilesRes.data ?? []) {
    profileMap.set(row.id, row);
  }

  const result: Profile[] = [];
  for (const like of likeRows) {
    const row = profileMap.get(like.profile_id);
    if (!row) continue;
    result.push(
      enrichProfile(row, photosMap.get(row.id) ?? [], viewer, {
        liked_you: true,
        superliked_you: like.action === "superlike",
      })
    );
  }
  return result;
}

export async function getEnrichedMatches(
  supabase: TypedSupabase,
  viewer: ProfileRow
): Promise<Match[]> {
  const { data: matchRows, error: matchErr } = await supabase
    .from("matches")
    .select("*")
    .or(`user_a.eq.${viewer.id},user_b.eq.${viewer.id}`)
    .is("unmatched_at", null)
    .order("created_at", { ascending: false });

  if (matchErr) {
    throw new Error(`Failed to load matches: ${matchErr.message}`);
  }

  const rows = matchRows ?? [];
  if (rows.length === 0) return [];

  const otherIds = rows.map((m) =>
    m.user_a === viewer.id ? m.user_b : m.user_a
  );
  const matchIds = rows.map((m) => m.id);

  const [profilesRes, photosMap, messagesRes] = await Promise.all([
    supabase.from("profiles").select("*").in("id", otherIds),
    getPhotosByProfileIds(supabase, otherIds),
    supabase
      .from("messages")
      .select("*")
      .in("match_id", matchIds)
      .order("created_at", { ascending: false }),
  ]);

  if (profilesRes.error) {
    throw new Error(`Failed to load matched profiles: ${profilesRes.error.message}`);
  }

  const profileMap = new Map<string, ProfileRow>();
  for (const p of profilesRes.data ?? []) {
    profileMap.set(p.id, p);
  }

  const lastMessageMap = new Map<string, Message>();
  const unreadCountMap = new Map<string, number>();

  for (const msg of messagesRes.data ?? []) {
    if (!lastMessageMap.has(msg.match_id)) {
      lastMessageMap.set(msg.match_id, mapMessage(msg));
    }
    if (msg.sender_id !== viewer.id && !msg.read_at) {
      unreadCountMap.set(
        msg.match_id,
        (unreadCountMap.get(msg.match_id) ?? 0) + 1
      );
    }
  }

  const matches: Match[] = [];
  for (const m of rows) {
    const otherId = m.user_a === viewer.id ? m.user_b : m.user_a;
    const otherRow = profileMap.get(otherId);
    if (!otherRow) continue;

    matches.push({
      id: m.id,
      user_a: m.user_a,
      user_b: m.user_b,
      created_at: m.created_at,
      unmatched_at: m.unmatched_at,
      matched_by_action: m.matched_by_action,
      other_profile: enrichProfile(
        otherRow,
        photosMap.get(otherId) ?? [],
        viewer
      ),
      last_message: lastMessageMap.get(m.id) ?? null,
      unread_count: unreadCountMap.get(m.id) ?? 0,
    });
  }

  matches.sort((a, b) => {
    const timeA = new Date(a.last_message?.created_at ?? a.created_at).getTime();
    const timeB = new Date(b.last_message?.created_at ?? b.created_at).getTime();
    return timeB - timeA;
  });

  return matches;
}

export async function getEnrichedMatchById(
  supabase: TypedSupabase,
  viewer: ProfileRow,
  matchId: string
): Promise<Match | null> {
  const { data: matchRow, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();

  if (error || !matchRow) return null;
  if (matchRow.user_a !== viewer.id && matchRow.user_b !== viewer.id) {
    return null;
  }

  const otherId = matchRow.user_a === viewer.id ? matchRow.user_b : matchRow.user_a;
  const [otherProfile, lastMsgRes, unreadRes] = await Promise.all([
    getEnrichedProfileById(supabase, otherId, viewer),
    supabase
      .from("messages")
      .select("*")
      .eq("match_id", matchId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("match_id", matchId)
      .neq("sender_id", viewer.id)
      .is("read_at", null),
  ]);

  if (!otherProfile) return null;

  return {
    id: matchRow.id,
    user_a: matchRow.user_a,
    user_b: matchRow.user_b,
    created_at: matchRow.created_at,
    unmatched_at: matchRow.unmatched_at,
    matched_by_action: matchRow.matched_by_action,
    other_profile: otherProfile,
    last_message: lastMsgRes.data ? mapMessage(lastMsgRes.data) : null,
    unread_count: unreadRes.count ?? 0,
  };
}

export async function getMeSummary(
  supabase: TypedSupabase,
  user: User
): Promise<MeSummary> {
  const profileRow = await ensureProfileForUser(supabase, user);
  const [photosMap, likesRes, matchesRes] = await Promise.all([
    getPhotosByProfileIds(supabase, [profileRow.id]),
    supabase.rpc("get_likes_you"),
    supabase
      .from("matches")
      .select("id")
      .or(`user_a.eq.${profileRow.id},user_b.eq.${profileRow.id}`)
      .is("unmatched_at", null),
  ]);

  const likesYouCount =
    !likesRes.error && Array.isArray(likesRes.data) ? likesRes.data.length : 0;

  let unreadCount = 0;
  const activeMatchIds = (matchesRes.data ?? []).map((m) => m.id);
  if (activeMatchIds.length > 0) {
    const { count } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .in("match_id", activeMatchIds)
      .neq("sender_id", profileRow.id)
      .is("read_at", null);
    unreadCount = count ?? 0;
  }

  return {
    profile: enrichProfile(
      profileRow,
      photosMap.get(profileRow.id) ?? [],
      null
    ),
    likes_you_count: likesYouCount,
    unread_count: unreadCount,
  };
}

export async function getMessagesForMatch(
  supabase: TypedSupabase,
  matchId: string
): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("match_id", matchId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to load messages: ${error.message}`);
  }
  return (data ?? []).map(mapMessage);
}
