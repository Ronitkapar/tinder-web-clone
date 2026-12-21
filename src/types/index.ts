export type { Database, Json, DatabaseProfilePrompt } from "./database";

export interface ProfilePrompt {
  question: string;
  answer: string;
}

export interface ProfilePhoto {
  id: string;
  profile_id: string;
  url: string;
  storage_path?: string | null;
  position: number;
  is_primary: boolean;
  created_at?: string;
}

export interface Profile {
  id: string;
  email?: string | null;
  display_name: string;
  birth_date: string;
  age: number;
  gender: string;
  interested_in: string;
  bio: string;
  job_title: string | null;
  company: string | null;
  school: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  distance_km?: number | null;
  height_cm: number | null;
  zodiac: string | null;
  drinking: string | null;
  smoking: string | null;
  workout: string | null;
  looking_for: string | null;
  anthem_title: string | null;
  anthem_artist: string | null;
  anthem_cover_url: string | null;
  interests: string[];
  prompts: ProfilePrompt[];
  verified: boolean;
  is_demo: boolean;
  last_active_at: string;
  show_read_receipts: boolean;
  global_mode: boolean;
  min_age: number;
  max_age: number;
  max_distance_km: number;
  explore_tags: string[];
  photos: ProfilePhoto[];
  liked_you?: boolean;
  superliked_you?: boolean;
  shared_interests?: string[];
}

export type SwipeAction = "like" | "nope" | "superlike";

export interface Swipe {
  id: string;
  swiper_id: string;
  target_id: string;
  action: SwipeAction;
  created_at: string;
}

export type MessageKind = "text" | "gif" | "icebreaker";

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  kind: MessageKind;
  media_url?: string | null;
  created_at: string;
  read_at?: string | null;
}

export interface Match {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
  unmatched_at?: string | null;
  matched_by_action?: SwipeAction | string | null;
  other_profile: Profile;
  last_message?: Message | null;
  unread_count: number;
}

export type ReportBlockKind = "report" | "block" | "unmatch";

export interface ReportBlock {
  id: string;
  reporter_id: string;
  target_id: string;
  kind: ReportBlockKind;
  reason?: string | null;
  created_at: string;
}

export interface DiscoveryFilters {
  exploreTag?: string | null;
  minAge?: number;
  maxAge?: number;
  maxDistanceKm?: number;
  interestedIn?: string;
  globalMode?: boolean;
}

export type AppView =
  | "discovery"
  | "explore"
  | "likes"
  | "chat"
  | "edit-profile"
  | "settings";

export interface RecordSwipeResult {
  matched: boolean;
  match: Match | null;
  swipe: Swipe;
}

export interface RewindResult {
  rewound: boolean;
  target_profile: Profile | null;
  action: SwipeAction | null;
}

export interface MeSummary {
  profile: Profile;
  likes_you_count: number;
  unread_count: number;
}

export type ExploreIconName =
  | "HeartHandshake"
  | "Coffee"
  | "MoonStar"
  | "Plane"
  | "Music"
  | "UtensilsCrossed"
  | "Dumbbell"
  | "Palette";

export interface ExploreCategory {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  gradient: string;
  iconName: ExploreIconName;
}

export interface GifSticker {
  id: string;
  label: string;
  caption: string;
  emoji: string;
  gradient: string;
  accent: string;
  svgDataUri: string;
}

export interface ShortcutHint {
  keyLabel: string;
  action: string;
  code: string;
}
