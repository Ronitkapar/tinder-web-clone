export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface DatabaseProfilePrompt {
  question: string;
  answer: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string;
          birth_date: string;
          gender: string;
          interested_in: string;
          bio: string;
          job_title: string | null;
          company: string | null;
          school: string | null;
          city: string | null;
          latitude: number | null;
          longitude: number | null;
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
          prompts: DatabaseProfilePrompt[];
          verified: boolean;
          is_demo: boolean;
          last_active_at: string;
          show_read_receipts: boolean;
          global_mode: boolean;
          min_age: number;
          max_age: number;
          max_distance_km: number;
          explore_tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name: string;
          birth_date: string;
          gender: string;
          interested_in?: string;
          bio?: string;
          job_title?: string | null;
          company?: string | null;
          school?: string | null;
          city?: string | null;
          latitude?: number | null;
          longitude?: number | null;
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
          prompts?: DatabaseProfilePrompt[];
          verified?: boolean;
          is_demo?: boolean;
          last_active_at?: string;
          show_read_receipts?: boolean;
          global_mode?: boolean;
          min_age?: number;
          max_age?: number;
          max_distance_km?: number;
          explore_tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          display_name?: string;
          birth_date?: string;
          gender?: string;
          interested_in?: string;
          bio?: string;
          job_title?: string | null;
          company?: string | null;
          school?: string | null;
          city?: string | null;
          latitude?: number | null;
          longitude?: number | null;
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
          prompts?: DatabaseProfilePrompt[];
          verified?: boolean;
          is_demo?: boolean;
          last_active_at?: string;
          show_read_receipts?: boolean;
          global_mode?: boolean;
          min_age?: number;
          max_age?: number;
          max_distance_km?: number;
          explore_tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profile_photos: {
        Row: {
          id: string;
          profile_id: string;
          url: string;
          storage_path: string | null;
          position: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          url: string;
          storage_path?: string | null;
          position?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          url?: string;
          storage_path?: string | null;
          position?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profile_photos_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      swipes: {
        Row: {
          id: string;
          swiper_id: string;
          target_id: string;
          action: "like" | "nope" | "superlike";
          created_at: string;
        };
        Insert: {
          id?: string;
          swiper_id: string;
          target_id: string;
          action: "like" | "nope" | "superlike";
          created_at?: string;
        };
        Update: {
          id?: string;
          swiper_id?: string;
          target_id?: string;
          action?: "like" | "nope" | "superlike";
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "swipes_swiper_id_fkey";
            columns: ["swiper_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "swipes_target_id_fkey";
            columns: ["target_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      matches: {
        Row: {
          id: string;
          user_a: string;
          user_b: string;
          matched_by_action: string | null;
          created_at: string;
          unmatched_at: string | null;
        };
        Insert: {
          id?: string;
          user_a: string;
          user_b: string;
          matched_by_action?: string | null;
          created_at?: string;
          unmatched_at?: string | null;
        };
        Update: {
          id?: string;
          user_a?: string;
          user_b?: string;
          matched_by_action?: string | null;
          created_at?: string;
          unmatched_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "matches_user_a_fkey";
            columns: ["user_a"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_user_b_fkey";
            columns: ["user_b"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          body: string;
          kind: "text" | "gif" | "icebreaker";
          media_url: string | null;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          id?: string;
          match_id: string;
          sender_id: string;
          body: string;
          kind?: "text" | "gif" | "icebreaker";
          media_url?: string | null;
          created_at?: string;
          read_at?: string | null;
        };
        Update: {
          id?: string;
          match_id?: string;
          sender_id?: string;
          body?: string;
          kind?: "text" | "gif" | "icebreaker";
          media_url?: string | null;
          created_at?: string;
          read_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "messages_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reports_and_blocks: {
        Row: {
          id: string;
          reporter_id: string;
          target_id: string;
          kind: "report" | "block" | "unmatch";
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          target_id: string;
          kind: "report" | "block" | "unmatch";
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          target_id?: string;
          kind?: "report" | "block" | "unmatch";
          reason?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_and_blocks_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_and_blocks_target_id_fkey";
            columns: ["target_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      record_swipe: {
        Args: {
          p_target_id: string;
          p_action: string;
        };
        Returns: Json;
      };
      rewind_last_swipe: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_discovery_feed: {
        Args: {
          p_limit?: number;
          p_explore_tag?: string | null;
        };
        Returns: Database["public"]["Tables"]["profiles"]["Row"][];
      };
      get_likes_you: {
        Args: Record<PropertyKey, never>;
        Returns: {
          profile_id: string;
          action: string;
          liked_at: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
