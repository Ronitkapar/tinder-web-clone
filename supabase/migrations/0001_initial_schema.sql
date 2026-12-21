-- Tinder Web Replica - Initial Schema, RLS, RPCs, Storage & Realtime
-- Safe and idempotent to run multiple times.

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null,
  birth_date date not null,
  gender text not null,
  interested_in text not null default 'everyone',
  bio text not null default '',
  job_title text,
  company text,
  school text,
  city text,
  latitude double precision,
  longitude double precision,
  height_cm integer,
  zodiac text,
  drinking text,
  smoking text,
  workout text,
  looking_for text,
  anthem_title text,
  anthem_artist text,
  anthem_cover_url text,
  interests text[] not null default '{}',
  prompts jsonb not null default '[]'::jsonb,
  verified boolean not null default false,
  is_demo boolean not null default false,
  last_active_at timestamptz not null default now(),
  show_read_receipts boolean not null default true,
  global_mode boolean not null default false,
  min_age integer not null default 18,
  max_age integer not null default 45,
  max_distance_km integer not null default 50,
  explore_tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  url text not null,
  storage_path text,
  position integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('like', 'nope', 'superlike')),
  created_at timestamptz not null default now(),
  constraint swipes_no_self check (swiper_id <> target_id),
  unique (swiper_id, target_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  matched_by_action text default 'like',
  created_at timestamptz not null default now(),
  unmatched_at timestamptz,
  check (user_a < user_b),
  unique (user_a, user_b)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  kind text not null default 'text' check (kind in ('text', 'gif', 'icebreaker')),
  media_url text,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.reports_and_blocks (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('report', 'block', 'unmatch')),
  reason text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

create index if not exists idx_profile_photos_profile_pos
  on public.profile_photos (profile_id, position);

create index if not exists idx_swipes_swiper_created
  on public.swipes (swiper_id, created_at desc);

create index if not exists idx_swipes_target_action
  on public.swipes (target_id, action);

create index if not exists idx_matches_user_a
  on public.matches (user_a);

create index if not exists idx_matches_user_b
  on public.matches (user_b);

create index if not exists idx_messages_match_created
  on public.messages (match_id, created_at);

create index if not exists idx_reports_reporter_target
  on public.reports_and_blocks (reporter_id, target_id);

create index if not exists idx_reports_target_kind
  on public.reports_and_blocks (target_id, kind);

create index if not exists idx_profiles_explore_tags
  on public.profiles using gin (explore_tags);

-- ============================================================================
-- 3. UPDATED_AT TRIGGER
-- ============================================================================

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

-- ============================================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.profile_photos enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.reports_and_blocks enable row level security;

-- profiles
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles for delete
  to authenticated
  using (id = auth.uid());

-- profile_photos
drop policy if exists "Profile photos are viewable by everyone" on public.profile_photos;
create policy "Profile photos are viewable by everyone"
  on public.profile_photos for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can insert their own photos" on public.profile_photos;
create policy "Users can insert their own photos"
  on public.profile_photos for insert
  to authenticated
  with check (profile_id = auth.uid());

drop policy if exists "Users can update their own photos" on public.profile_photos;
create policy "Users can update their own photos"
  on public.profile_photos for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

drop policy if exists "Users can delete their own photos" on public.profile_photos;
create policy "Users can delete their own photos"
  on public.profile_photos for delete
  to authenticated
  using (profile_id = auth.uid());

-- swipes
drop policy if exists "Users can view their own swipes" on public.swipes;
create policy "Users can view their own swipes"
  on public.swipes for select
  to authenticated
  using (swiper_id = auth.uid());

drop policy if exists "Users can create their own swipes" on public.swipes;
create policy "Users can create their own swipes"
  on public.swipes for insert
  to authenticated
  with check (swiper_id = auth.uid() and target_id <> auth.uid());

drop policy if exists "Users can update their own swipes" on public.swipes;
create policy "Users can update their own swipes"
  on public.swipes for update
  to authenticated
  using (swiper_id = auth.uid())
  with check (swiper_id = auth.uid() and target_id <> auth.uid());

drop policy if exists "Users can delete their own swipes" on public.swipes;
create policy "Users can delete their own swipes"
  on public.swipes for delete
  to authenticated
  using (swiper_id = auth.uid());

-- matches
drop policy if exists "Participants can view their matches" on public.matches;
create policy "Participants can view their matches"
  on public.matches for select
  to authenticated
  using (user_a = auth.uid() or user_b = auth.uid());

drop policy if exists "Participants can update their matches" on public.matches;
create policy "Participants can update their matches"
  on public.matches for update
  to authenticated
  using (user_a = auth.uid() or user_b = auth.uid())
  with check (user_a = auth.uid() or user_b = auth.uid());

-- messages
drop policy if exists "Participants can view messages in their matches" on public.messages;
create policy "Participants can view messages in their matches"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1
      from public.matches m
      where m.id = messages.match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

drop policy if exists "Participants can send messages in active matches" on public.messages;
create policy "Participants can send messages in active matches"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1
      from public.matches m
      where m.id = messages.match_id
        and m.unmatched_at is null
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

drop policy if exists "Participants can update messages in their matches" on public.messages;
create policy "Participants can update messages in their matches"
  on public.messages for update
  to authenticated
  using (
    exists (
      select 1
      from public.matches m
      where m.id = messages.match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.matches m
      where m.id = messages.match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

-- reports_and_blocks
drop policy if exists "Users can view their own reports and blocks" on public.reports_and_blocks;
create policy "Users can view their own reports and blocks"
  on public.reports_and_blocks for select
  to authenticated
  using (reporter_id = auth.uid());

drop policy if exists "Users can create reports and blocks" on public.reports_and_blocks;
create policy "Users can create reports and blocks"
  on public.reports_and_blocks for insert
  to authenticated
  with check (reporter_id = auth.uid() and target_id <> auth.uid());

-- ============================================================================
-- 5. ATOMIC RPCs (security definer)
-- ============================================================================

create or replace function public.record_swipe(p_target_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_swipe public.swipes%rowtype;
  v_reciprocal_action text;
  v_user_a uuid;
  v_user_b uuid;
  v_match_id uuid;
  v_existing_unmatched timestamptz;
  v_matched boolean := false;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_target_id is null or p_target_id = v_uid then
    raise exception 'Invalid swipe target';
  end if;

  if p_action not in ('like', 'nope', 'superlike') then
    raise exception 'Invalid swipe action: %', p_action;
  end if;

  if not exists (select 1 from public.profiles where id = p_target_id) then
    raise exception 'Target profile not found';
  end if;

  insert into public.swipes (swiper_id, target_id, action, created_at)
  values (v_uid, p_target_id, p_action, now())
  on conflict (swiper_id, target_id)
  do update set
    action = excluded.action,
    created_at = now()
  returning * into v_swipe;

  if p_action in ('like', 'superlike') then
    select s.action into v_reciprocal_action
    from public.swipes s
    where s.swiper_id = p_target_id
      and s.target_id = v_uid
      and s.action in ('like', 'superlike')
    limit 1;

    if v_reciprocal_action is not null then
      v_user_a := least(v_uid, p_target_id);
      v_user_b := greatest(v_uid, p_target_id);

      select id, unmatched_at into v_match_id, v_existing_unmatched
      from public.matches
      where user_a = v_user_a and user_b = v_user_b;

      if v_match_id is null then
        insert into public.matches (user_a, user_b, matched_by_action, created_at)
        values (
          v_user_a,
          v_user_b,
          case
            when p_action = 'superlike' or v_reciprocal_action = 'superlike' then 'superlike'
            else 'like'
          end,
          now()
        )
        returning id into v_match_id;
        v_matched := true;
      elsif v_existing_unmatched is null then
        v_matched := true;
      else
        -- Previously unmatched; keep match inactive
        v_matched := false;
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'matched', v_matched,
    'match_id', case when v_matched then v_match_id else null end,
    'swipe', to_jsonb(v_swipe)
  );
end;
$$;

create or replace function public.rewind_last_swipe()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_swipe public.swipes%rowtype;
  v_user_a uuid;
  v_user_b uuid;
  v_match_id uuid;
  v_msg_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_swipe
  from public.swipes
  where swiper_id = v_uid
  order by created_at desc
  limit 1;

  if v_swipe.id is null then
    return jsonb_build_object(
      'rewound', false,
      'target_id', null,
      'action', null
    );
  end if;

  -- Check if this swipe created a fresh match with no messages yet
  v_user_a := least(v_uid, v_swipe.target_id);
  v_user_b := greatest(v_uid, v_swipe.target_id);

  select id into v_match_id
  from public.matches
  where user_a = v_user_a
    and user_b = v_user_b
    and unmatched_at is null;

  if v_match_id is not null then
    select count(*) into v_msg_count
    from public.messages
    where match_id = v_match_id;

    if v_msg_count = 0 then
      delete from public.matches where id = v_match_id;
    end if;
  end if;

  delete from public.swipes where id = v_swipe.id;

  return jsonb_build_object(
    'rewound', true,
    'target_id', v_swipe.target_id,
    'action', v_swipe.action
  );
end;
$$;

create or replace function public.get_discovery_feed(
  p_limit integer default 20,
  p_explore_tag text default null
)
returns setof public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_viewer public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_viewer
  from public.profiles
  where id = v_uid;

  if v_viewer.id is null then
    return;
  end if;

  return query
  select p.*
  from public.profiles p
  where p.id <> v_uid
    -- Exclude already swiped
    and not exists (
      select 1 from public.swipes s
      where s.swiper_id = v_uid and s.target_id = p.id
    )
    -- Exclude existing matches (active or unmatched)
    and not exists (
      select 1 from public.matches m
      where m.user_a = least(v_uid, p.id)
        and m.user_b = greatest(v_uid, p.id)
    )
    -- Exclude reported, blocked, or unmatched in reports_and_blocks
    and not exists (
      select 1 from public.reports_and_blocks rb
      where (rb.reporter_id = v_uid and rb.target_id = p.id)
         or (rb.reporter_id = p.id and rb.target_id = v_uid and rb.kind in ('block', 'unmatch'))
    )
    -- Age filter
    and date_part('year', age(current_date, p.birth_date)) >= coalesce(v_viewer.min_age, 18)
    and date_part('year', age(current_date, p.birth_date)) <= coalesce(v_viewer.max_age, 99)
    -- Gender preference filter (ignored if global_mode or interested_in = 'everyone')
    and (
      coalesce(v_viewer.interested_in, 'everyone') = 'everyone'
      or (lower(v_viewer.interested_in) in ('women', 'woman', 'female') and lower(p.gender) in ('woman', 'female', 'women'))
      or (lower(v_viewer.interested_in) in ('men', 'man', 'male') and lower(p.gender) in ('man', 'male', 'men'))
      or (lower(v_viewer.interested_in) in ('non-binary', 'nonbinary') and lower(p.gender) in ('non-binary', 'nonbinary'))
    )
    -- Optional Explore tag filter
    and (
      p_explore_tag is null
      or btrim(p_explore_tag) = ''
      or p.explore_tags @> array[p_explore_tag]
    )
  order by
    -- Surface profiles that already liked/superliked the viewer first for crisp match discovery
    case
      when exists (
        select 1 from public.swipes s2
        where s2.swiper_id = p.id
          and s2.target_id = v_uid
          and s2.action = 'superlike'
      ) then 0
      when exists (
        select 1 from public.swipes s2
        where s2.swiper_id = p.id
          and s2.target_id = v_uid
          and s2.action = 'like'
      ) then 1
      else 2
    end,
    p.last_active_at desc
  limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;

create or replace function public.get_likes_you()
returns table (
  profile_id uuid,
  action text,
  liked_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select s.swiper_id as profile_id, s.action, s.created_at as liked_at
  from public.swipes s
  where s.target_id = v_uid
    and s.action in ('like', 'superlike')
    and not exists (
      select 1 from public.swipes s_out
      where s_out.swiper_id = v_uid and s_out.target_id = s.swiper_id
    )
    and not exists (
      select 1 from public.matches m
      where m.user_a = least(v_uid, s.swiper_id)
        and m.user_b = greatest(v_uid, s.swiper_id)
    )
    and not exists (
      select 1 from public.reports_and_blocks rb
      where (rb.reporter_id = v_uid and rb.target_id = s.swiper_id)
         or (rb.reporter_id = s.swiper_id and rb.target_id = v_uid and rb.kind in ('block', 'unmatch'))
    )
  order by
    case when s.action = 'superlike' then 0 else 1 end,
    s.created_at desc;
end;
$$;

grant execute on function public.record_swipe(uuid, text) to authenticated;
grant execute on function public.rewind_last_swipe() to authenticated;
grant execute on function public.get_discovery_feed(integer, text) to authenticated;
grant execute on function public.get_likes_you() to authenticated;

-- ============================================================================
-- 6. STORAGE BUCKET & POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for profile-photos" on storage.objects;
create policy "Public read access for profile-photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'profile-photos');

drop policy if exists "Users can upload their own profile photos" on storage.objects;
create policy "Users can upload their own profile photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can update their own profile photos" on storage.objects;
create policy "Users can update their own profile photos"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can delete their own profile photos" on storage.objects;
create policy "Users can delete their own profile photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================================
-- 7. REALTIME PUBLICATION
-- ============================================================================

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.matches;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
