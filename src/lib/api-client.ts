import type {
  Match,
  Message,
  MessageKind,
  MeSummary,
  Profile,
  ProfilePhoto,
  ProfilePrompt,
  RecordSwipeResult,
  RewindResult,
  SwipeAction,
} from "@/types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJson<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(input, {
    ...init,
    headers,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const errMsg =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new ApiError(errMsg, res.status);
  }

  return data as T;
}

export interface AuthResponse {
  user: { id: string; email: string | null };
  profile: Profile;
}

export interface SignupPayload {
  email: string;
  password: string;
  display_name: string;
  birth_date: string;
  gender: string;
  interested_in?: string;
  city?: string;
}

export interface ProfilePatchPayload {
  display_name?: string;
  birth_date?: string;
  gender?: string;
  interested_in?: string;
  bio?: string;
  job_title?: string | null;
  company?: string | null;
  school?: string | null;
  city?: string | null;
  height_cm?: number | null;
  zodiac?: string | null;
  drinking?: string | null;
  smoking?: string | null;
  workout?: string | null;
  looking_for?: string | null;
  anthem_title?: string | null;
  anthem_artist?: string | null;
  anthem_cover_url?: string | null;
  interests?: string[];
  prompts?: ProfilePrompt[];
  show_read_receipts?: boolean;
  global_mode?: boolean;
  min_age?: number;
  max_age?: number;
  max_distance_km?: number;
  explore_tags?: string[];
}

export async function loginWithDemo(): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/api/auth/demo", {
    method: "POST",
  });
}

export async function signUp(payload: SignupPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function signIn(
  email: string,
  password: string
): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signOut(): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>("/api/auth/logout", {
    method: "POST",
  });
}

export type OptionalMeSummary = {
  profile: Profile | null;
  likes_you_count: number;
  unread_count: number;
};

export async function fetchMe(silent: true): Promise<OptionalMeSummary>;
export async function fetchMe(silent?: false): Promise<MeSummary>;
export async function fetchMe(
  silent?: boolean
): Promise<MeSummary | OptionalMeSummary> {
  return requestJson<MeSummary | OptionalMeSummary>(
    silent ? "/api/me?optional=1" : "/api/me"
  );
}

export async function updateProfile(
  patch: ProfilePatchPayload
): Promise<{ profile: Profile }> {
  return requestJson<{ profile: Profile }>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function uploadProfilePhoto(
  file: File
): Promise<{ photo: ProfilePhoto }> {
  const formData = new FormData();
  formData.append("file", file);
  return requestJson<{ photo: ProfilePhoto }>("/api/profile/photos", {
    method: "POST",
    body: formData,
  });
}

export async function deleteProfilePhoto(
  photoId: string
): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>(`/api/profile/photos/${encodeURIComponent(photoId)}`, {
    method: "DELETE",
  });
}

export async function reorderProfilePhotos(
  photoIds: string[]
): Promise<{ photos: ProfilePhoto[] }> {
  return requestJson<{ photos: ProfilePhoto[] }>("/api/profile/photos/reorder", {
    method: "PATCH",
    body: JSON.stringify({ photoIds }),
  });
}

export async function fetchDiscovery(params?: {
  exploreTag?: string | null;
  limit?: number;
}): Promise<{ profiles: Profile[] }> {
  const search = new URLSearchParams();
  if (params?.exploreTag) search.set("exploreTag", params.exploreTag);
  if (params?.limit) search.set("limit", String(params.limit));
  const qs = search.toString();
  return requestJson<{ profiles: Profile[] }>(`/api/discovery${qs ? `?${qs}` : ""}`);
}

export async function recordSwipe(
  targetId: string,
  action: SwipeAction
): Promise<RecordSwipeResult> {
  return requestJson<RecordSwipeResult>("/api/swipes", {
    method: "POST",
    body: JSON.stringify({ targetId, action }),
  });
}

export async function rewindLastSwipe(): Promise<RewindResult> {
  return requestJson<RewindResult>("/api/swipes/rewind", {
    method: "POST",
  });
}

export async function fetchLikesYou(): Promise<{ profiles: Profile[] }> {
  return requestJson<{ profiles: Profile[] }>("/api/likes-you");
}

export async function fetchMatches(): Promise<{ matches: Match[] }> {
  return requestJson<{ matches: Match[] }>("/api/matches");
}

export async function unmatch(
  matchId: string,
  reason?: string
): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>(
    `/api/matches/${encodeURIComponent(matchId)}/unmatch`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    }
  );
}

export async function fetchMessages(
  matchId: string
): Promise<{ messages: Message[] }> {
  return requestJson<{ messages: Message[] }>(
    `/api/matches/${encodeURIComponent(matchId)}/messages`
  );
}

export async function sendMessage(
  matchId: string,
  payload: { body: string; kind?: MessageKind; media_url?: string | null }
): Promise<{ message: Message }> {
  return requestJson<{ message: Message }>(
    `/api/matches/${encodeURIComponent(matchId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function markMatchRead(matchId: string): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>(
    `/api/matches/${encodeURIComponent(matchId)}/read`,
    {
      method: "POST",
    }
  );
}

export async function reportOrBlock(payload: {
  targetId: string;
  kind: "report" | "block";
  reason?: string;
}): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>("/api/reports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
