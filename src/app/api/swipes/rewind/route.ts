import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureProfileForUser, getEnrichedProfileById } from "@/lib/queries";
import type { SwipeAction } from "@/types";

interface RpcRewindResponse {
  rewound: boolean;
  target_id: string | null;
  action: SwipeAction | null;
}

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("rewind_last_swipe");
  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to rewind swipe." },
      { status: 400 }
    );
  }

  const payload = data as unknown as RpcRewindResponse;
  if (!payload.rewound || !payload.target_id) {
    return NextResponse.json({
      rewound: false,
      target_profile: null,
      action: null,
    });
  }

  try {
    const viewer = await ensureProfileForUser(supabase, user);
    const targetProfile = await getEnrichedProfileById(
      supabase,
      payload.target_id,
      viewer
    );
    return NextResponse.json({
      rewound: true,
      target_profile: targetProfile,
      action: payload.action,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load rewound profile." },
      { status: 500 }
    );
  }
}
