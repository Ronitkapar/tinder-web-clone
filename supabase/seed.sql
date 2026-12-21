-- Tinder Web Replica - Idempotent SQL Seed
-- Safe to run multiple times via Supabase SQL Editor or MCP execute_sql.
-- Demo account: demo@tinderclone.app / TinderDemo2026!

create extension if not exists pgcrypto;
set search_path = public, extensions, auth;

do $$
declare
  v_demo_id uuid;
  v_uid uuid;
  v_match_id uuid;
  v_ua uuid;
  v_ub uuid;
  v_other_id uuid;
  v_msg_count integer;
  v_demo_pw text := crypt('TinderDemo2026!', gen_salt('bf'));
  v_seed_pw text := crypt('TinderSeed2026!#NoLogin', gen_salt('bf'));
begin

  -- Alex Rivera (alex)
  select id into v_uid from auth.users where lower(email) = lower('demo@tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000001'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'demo@tinderclone.app', v_demo_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Alex Rivera"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'demo@tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  else
    update auth.users set encrypted_password = v_demo_pw, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = v_uid;
  end if;
  v_demo_id := v_uid;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'demo@tinderclone.app', 'Alex Rivera', '1999-03-14'::date,
    'Man', 'everyone', 'Product designer who takes pour-over coffee slightly too seriously, collects vinyl I swear I''ll listen to, and always knows a taco spot within 10 minutes. Tell me your most controversial food take.',
    'Product Designer', 'Linear Labs', 'UC Berkeley',
    'San Francisco', 37.7749, -122.4194, 180,
    'Pisces', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Electric Feel', 'MGMT', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900&h=1200&fit=crop&q=85',
    ARRAY['Coffee', 'Design', 'Vinyl Records', 'Travel', 'Street Food', 'Hiking']::text[], '[{"question":"A perfect Sunday looks like","answer":"Ferry Building farmers market, a slow walk through Golden Gate Park, and cooking way too much pasta."},{"question":"My green flag is","answer":"I''ll remember your exact coffee order after one date and make us a road-trip playlist before we leave."}]'::jsonb, true, true,
    now() - interval '2 minutes', true, false, 18, 45, 80, ARRAY['coffee-date', 'creative-minds', 'foodies', 'music-lovers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Maya Chen (maya)
  select id into v_uid from auth.users where lower(email) = lower('maya.chen@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000002'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'maya.chen@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Maya Chen"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'maya.chen@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'maya.chen@seed.tinderclone.app', 'Maya Chen', '1999-07-22'::date,
    'Woman', 'everyone', 'Architectural photographer chasing golden hour and flaky croissants across the Bay. Half-marathoner by morning, natural wine enthusiast by night.',
    'Architectural Photographer', 'Studio Norte', 'RISD',
    'San Francisco', 37.7835, -122.4089, 168,
    'Cancer', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term partner',
    'Pink + White', 'Frank Ocean', 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=900&h=1200&fit=crop&q=85',
    ARRAY['Photography', 'Architecture', 'Coffee', 'Natural Wine', 'Travel', 'Art Galleries']::text[], '[{"question":"The quickest way to my heart is","answer":"An unprompted postcard, a good cardamom bun, and knowing where to find the best rooftop view."},{"question":"Two truths and a lie","answer":"I''ve photographed 14 countries, I can solve a Rubik''s cube in under a minute, I hate matcha."}]'::jsonb, true, false,
    now() - interval '4 minutes', true, false, 18, 45, 80, ARRAY['creative-minds', 'coffee-date', 'serious-daters', 'travelers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Liam Park (liam)
  select id into v_uid from auth.users where lower(email) = lower('liam.park@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000003'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'liam.park@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Liam Park"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'liam.park@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'liam.park@seed.tinderclone.app', 'Liam Park', '1997-11-03'::date,
    'Man', 'everyone', 'Sound engineer & weekend trail runner. Will happily debate the best ramen in Japantown or lend you a jacket at Outside Lands.',
    'Audio Engineer', 'Sonoma Sound', 'Stanford',
    'San Francisco', 37.7689, -122.4292, 183,
    'Scorpio', 'On special occasions', 'Non-smoker', 'Everyday', 'Long-term, open to short',
    'Less I Know The Better', 'Tame Impala', 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=900&h=1200&fit=crop&q=85',
    ARRAY['Live Music', 'Vinyl Records', 'Running', 'Street Food', 'Coffee', 'Hiking']::text[], '[{"question":"We''ll get along if","answer":"You treat concert earplugs seriously and still want late-night dumplings after the encore."},{"question":"Currently obsessed with","answer":"Restoring a 1978 Technics turntable and perfecting crispy chili oil from scratch."}]'::jsonb, true, false,
    now() - interval '9 minutes', true, false, 18, 45, 80, ARRAY['music-lovers', 'foodies', 'fitness', 'night-owls']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Elena Morales (elena)
  select id into v_uid from auth.users where lower(email) = lower('elena.morales@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000004'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'elena.morales@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Elena Morales"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'elena.morales@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'elena.morales@seed.tinderclone.app', 'Elena Morales', '1998-05-18'::date,
    'Woman', 'everyone', 'Pediatric resident running on iced oat lattes and pure optimism. Looking for someone who laughs at bad puns and dances in the kitchen.',
    'Resident Physician', 'UCSF Medical Center', 'UCLA',
    'San Francisco', 37.7631, -122.4586, 165,
    'Taurus', 'Socially on weekends', 'Non-smoker', 'Sometimes', 'Long-term partner',
    'Golden Hour', 'Kacey Musgraves', 'https://images.unsplash.com/photo-1461784121038-f088ca1e7714?w=900&h=1200&fit=crop&q=85',
    ARRAY['Coffee', 'Cooking', 'Yoga', 'Dogs', 'Travel', 'Stand-up Comedy']::text[], '[{"question":"My most controversial food opinion is","answer":"Pineapple belongs on pizza when paired with jalapeños. I will not be taking questions."},{"question":"I''ll fall for you if","answer":"You send voice notes instead of novels and say hi to every dog we pass."}]'::jsonb, true, false,
    now() - interval '14 minutes', true, false, 18, 45, 80, ARRAY['serious-daters', 'coffee-date', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Noah Bennett (noah)
  select id into v_uid from auth.users where lower(email) = lower('noah.bennett@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000005'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'noah.bennett@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Noah Bennett"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'noah.bennett@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'noah.bennett@seed.tinderclone.app', 'Noah Bennett', '1996-09-29'::date,
    'Man', 'everyone', 'Climate tech founder by day, amateur sourdough baker by weekend. Big fan of spontaneous Pacific Coast Highway drives.',
    'Founder', 'Canopy Grid', 'MIT',
    'Sausalito', 37.8591, -122.4853, 186,
    'Libra', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term partner',
    'Alaska', 'Maggie Rogers', 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=900&h=1200&fit=crop&q=85',
    ARRAY['Hiking', 'Road Trips', 'Surfing', 'Cooking', 'Podcasts', 'Travel']::text[], '[{"question":"The best trip I ever took was","answer":"Three weeks driving through Patagonia with a rented camera and terrible Spanish."},{"question":"I''m overly competitive about","answer":"Mario Kart, pub trivia, and parallel parking on a steep hill."}]'::jsonb, true, false,
    now() - interval '22 minutes', true, false, 18, 45, 80, ARRAY['travelers', 'fitness', 'serious-daters']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Priya Nair (priya)
  select id into v_uid from auth.users where lower(email) = lower('priya.nair@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000006'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'priya.nair@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Priya Nair"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'priya.nair@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'priya.nair@seed.tinderclone.app', 'Priya Nair', '2000-02-11'::date,
    'Woman', 'everyone', 'Brand strategist & ceramicist making slightly lopsided mugs. Looking for a museum partner who actually reads the tiny plaques.',
    'Brand Strategist', 'Figma', 'Brown University',
    'Oakland', 37.8044, -122.2712, 162,
    'Aquarius', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Heat Waves', 'Glass Animals', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900&h=1200&fit=crop&q=85',
    ARRAY['Design', 'Art Galleries', 'Thrifting', 'Coffee', 'Pilates', 'Indie Film']::text[], '[{"question":"Don''t hate me if I","answer":"Turn our coffee walk into a two-hour detour through a vintage bookstore."},{"question":"You should leave a comment if","answer":"You''ve got a playlist for rainy Sundays or a favorite gallery in the city."}]'::jsonb, true, false,
    now() - interval '18 minutes', true, false, 18, 45, 80, ARRAY['creative-minds', 'coffee-date', 'night-owls']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Zoe Takahashi (zoe)
  select id into v_uid from auth.users where lower(email) = lower('zoe.takahashi@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000007'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'zoe.takahashi@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Zoe Takahashi"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'zoe.takahashi@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'zoe.takahashi@seed.tinderclone.app', 'Zoe Takahashi', '1998-12-08'::date,
    'Woman', 'everyone', 'Bouldering addict, late-night izakaya hunter, and proud plant parent (19 alive, 2 under negotiation).',
    'Software Engineer', 'Stripe', 'University of Washington',
    'San Francisco', 37.7577, -122.4376, 164,
    'Sagittarius', 'On special occasions', 'Non-smoker', 'Everyday', 'Short-term, open to long',
    'Midnight City', 'M83', 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900&h=1200&fit=crop&q=85',
    ARRAY['Climbing', 'Street Food', 'Travel', 'Board Games', 'Live Music', 'Specialty Tea']::text[], '[{"question":"A perfect Sunday looks like","answer":"Crushing a V5 problem, finding spicy tonkotsu, and catching a midnight screening at the Roxie."},{"question":"I''m overly competitive about","answer":"Catan, trivia nights, and guessing the plot twist before minute 30."}]'::jsonb, false, false,
    now() - interval '27 minutes', true, false, 18, 45, 80, ARRAY['fitness', 'foodies', 'night-owls', 'travelers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Sofia Alvarez (sofia)
  select id into v_uid from auth.users where lower(email) = lower('sofia.alvarez@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000008'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'sofia.alvarez@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Sofia Alvarez"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'sofia.alvarez@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'sofia.alvarez@seed.tinderclone.app', 'Sofia Alvarez', '1998-04-12'::date,
    'Woman', 'everyone', 'Art director & mezcal enthusiast. Splitting my time between gallery openings, Mission tacos, and planning a trip to Oaxaca.',
    'Art Director', 'Koto Studio', 'Parsons',
    'San Francisco', 37.7599, -122.4148, 169,
    'Aries', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Breathe Deeper', 'Tame Impala', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&h=1200&fit=crop&q=85',
    ARRAY['Design', 'Art Galleries', 'Street Food', 'Travel', 'Coffee', 'Natural Wine']::text[], '[{"question":"The quickest way to my heart is","answer":"Good banter, strong espresso, and recommending a movie I''ve somehow never seen."},{"question":"The best trip I ever took was","answer":"A week in Lisbon eating pastel de nata twice a day and sketching tile walls."}]'::jsonb, true, false,
    now() - interval '3 minutes', true, false, 18, 45, 80, ARRAY['creative-minds', 'foodies', 'travelers', 'coffee-date']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Marcus Cole (marcus)
  select id into v_uid from auth.users where lower(email) = lower('marcus.cole@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000009'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'marcus.cole@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Marcus Cole"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'marcus.cole@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'marcus.cole@seed.tinderclone.app', 'Marcus Cole', '1996-08-25'::date,
    'Man', 'everyone', 'Architectural lighting designer and vinyl nerd. I know every hidden jazz bar in the city and make a mean spicy margarita.',
    'Lighting Designer', 'Atelier Lumen', 'Cal Poly',
    'San Francisco', 37.7793, -122.4193, 185,
    'Virgo', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term partner',
    'Redbone', 'Childish Gambino', 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=900&h=1200&fit=crop&q=85',
    ARRAY['Vinyl Records', 'Live Music', 'Architecture', 'Cooking', 'Hiking', 'Photography']::text[], '[{"question":"We''ll get along if","answer":"You appreciate a great dim-lit cocktail bar and stay out way past your bedtime for live brass."}]'::jsonb, true, false,
    now() - interval '6 minutes', true, false, 18, 45, 80, ARRAY['music-lovers', 'night-owls', 'creative-minds']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Hannah Lindqvist (hannah)
  select id into v_uid from auth.users where lower(email) = lower('hannah.lindqvist@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000010'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'hannah.lindqvist@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Hannah Lindqvist"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'hannah.lindqvist@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'hannah.lindqvist@seed.tinderclone.app', 'Hannah Lindqvist', '1999-10-04'::date,
    'Woman', 'everyone', 'Marine biologist studying kelp forests along the coast. Give me cold ocean water, warm cinnamon rolls, and a golden retriever.',
    'Marine Biologist', 'Monterey Bay Lab', 'UC Santa Cruz',
    'Marin', 37.906, -122.545, 173,
    'Libra', 'On special occasions', 'Non-smoker', 'Everyday', 'Long-term partner',
    'Holocene', 'Bon Iver', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&h=1200&fit=crop&q=85',
    ARRAY['Surfing', 'Hiking', 'Dogs', 'Travel', 'Coffee', 'Reading']::text[], '[{"question":"A perfect Sunday looks like","answer":"Early tide-pool walk, post-surf burrito, and reading on the porch until sunset."}]'::jsonb, true, false,
    now() - interval '15 minutes', true, false, 18, 45, 80, ARRAY['fitness', 'travelers', 'serious-daters', 'coffee-date']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Devon Brooks (devon)
  select id into v_uid from auth.users where lower(email) = lower('devon.brooks@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000011'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'devon.brooks@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Devon Brooks"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'devon.brooks@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'devon.brooks@seed.tinderclone.app', 'Devon Brooks', '1997-01-19'::date,
    'Non-binary', 'everyone', 'Indie game producer, thrift-store detective, and karaoke closer. Always down for ramen at midnight or a Sunday flea market.',
    'Game Producer', 'Mothlight Games', 'USC',
    'Berkeley', 37.8715, -122.273, 175,
    'Capricorn', 'Socially on weekends', 'Non-smoker', 'Sometimes', 'New friends',
    'Supercut', 'Lorde', 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=900&h=1200&fit=crop&q=85',
    ARRAY['Karaoke', 'Thrifting', 'Board Games', 'Indie Film', 'Street Food', 'Cats']::text[], '[{"question":"Don''t hate me if I","answer":"Force you to sing a 2000s duet at 1 AM and judge restaurants solely on their chili crisp."}]'::jsonb, true, false,
    now() - interval '11 minutes', true, false, 18, 45, 80, ARRAY['night-owls', 'music-lovers', 'creative-minds', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Claire Dubois (claire)
  select id into v_uid from auth.users where lower(email) = lower('claire.dubois@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000012'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'claire.dubois@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Claire Dubois"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'claire.dubois@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'claire.dubois@seed.tinderclone.app', 'Claire Dubois', '1999-06-15'::date,
    'Woman', 'everyone', 'Pastry chef turned cookbook editor. Let me make you croissants after our third date and steal your hoodies after the fourth.',
    'Cookbook Editor', 'Ten Speed Press', 'CIA Greystone',
    'Oakland', 37.8199, -122.2569, 166,
    'Gemini', 'Socially on weekends', 'Non-smoker', 'Sometimes', 'Long-term partner',
    'La Vie En Rose', 'Édith Piaf', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&h=1200&fit=crop&q=85',
    ARRAY['Cooking', 'Coffee', 'Natural Wine', 'Reading', 'Travel', 'Street Food']::text[], '[{"question":"The quickest way to my heart is","answer":"Ordering extra fries for the table and actually splitting the last bite."}]'::jsonb, true, false,
    now() - interval '35 minutes', true, false, 18, 45, 80, ARRAY['foodies', 'coffee-date', 'serious-daters']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Ethan Wright (ethan)
  select id into v_uid from auth.users where lower(email) = lower('ethan.wright@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000013'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'ethan.wright@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Ethan Wright"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'ethan.wright@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'ethan.wright@seed.tinderclone.app', 'Ethan Wright', '1995-03-30'::date,
    'Man', 'everyone', 'Industrial designer building espresso gear. Weekend cyclist, weekday terrible joke teller. Dog dad to a chaotic corgi named Miso.',
    'Industrial Designer', 'Fellow Products', 'ArtCenter',
    'San Francisco', 37.7694, -122.4862, 181,
    'Aries', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Daylight', 'David Kushner', 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&h=1200&fit=crop&q=85',
    ARRAY['Coffee', 'Design', 'Dogs', 'Hiking', 'Architecture', 'Road Trips']::text[], '[{"question":"My green flag is","answer":"My dog will absolutely vouch for me and I always carry spare phone chargers."}]'::jsonb, true, false,
    now() - interval '41 minutes', true, false, 18, 45, 80, ARRAY['coffee-date', 'creative-minds', 'fitness']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Amara Osei (amara)
  select id into v_uid from auth.users where lower(email) = lower('amara.osei@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000014'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'amara.osei@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Amara Osei"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'amara.osei@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'amara.osei@seed.tinderclone.app', 'Amara Osei', '1997-11-27'::date,
    'Woman', 'everyone', 'Documentary filmmaker & vinyl collector. Tell me the strangest true story you know and where to find the best live DJ set tonight.',
    'Filmmaker', 'Independent', 'NYU Tisch',
    'San Francisco', 37.7726, -122.4313, 171,
    'Sagittarius', 'Socially on weekends', 'Social smoker', 'Often', 'Still figuring it out',
    'Free Mind', 'Tems', 'https://images.unsplash.com/photo-1499678329028-101435549a4e?w=900&h=1200&fit=crop&q=85',
    ARRAY['Indie Film', 'Vinyl Records', 'Live Music', 'Travel', 'Photography', 'Art Galleries']::text[], '[{"question":"You should leave a comment if","answer":"You have a movie recommendation that changed how you see the world."}]'::jsonb, true, false,
    now() - interval '52 minutes', true, false, 18, 45, 80, ARRAY['creative-minds', 'music-lovers', 'night-owls', 'travelers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Julian Santos (julian)
  select id into v_uid from auth.users where lower(email) = lower('julian.santos@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000015'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'julian.santos@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Julian Santos"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'julian.santos@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'julian.santos@seed.tinderclone.app', 'Julian Santos', '1998-08-09'::date,
    'Man', 'everyone', 'Tennis coach & PT student. Early mornings on the court, lazy afternoons with iced matcha, and zero chill during trivia night.',
    'Physical Therapist', 'Bay Club', 'UCSF',
    'Daly City', 37.6879, -122.4702, 184,
    'Leo', 'Not for me', 'Non-smoker', 'Everyday', 'Long-term partner',
    'As It Was', 'Harry Styles', 'https://images.unsplash.com/photo-1504150558240-0b4fd8946624?w=900&h=1200&fit=crop&q=85',
    ARRAY['Tennis', 'Running', 'Trivia Nights', 'Specialty Tea', 'Travel', 'Cooking']::text[], '[{"question":"I''m overly competitive about","answer":"Mixed doubles tennis and picking the exact right avocado at Trader Joe''s."}]'::jsonb, false, false,
    now() - interval '64 minutes', true, false, 18, 45, 80, ARRAY['fitness', 'serious-daters', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Nina Patel (nina)
  select id into v_uid from auth.users where lower(email) = lower('nina.patel@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000016'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'nina.patel@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Nina Patel"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'nina.patel@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'nina.patel@seed.tinderclone.app', 'Nina Patel', '2001-01-24'::date,
    'Woman', 'everyone', 'UX researcher who loves asking too many questions, sunset yoga at Crissy Field, and impulsive weekend flights.',
    'UX Researcher', 'Airbnb', 'Northwestern',
    'San Francisco', 37.7989, -122.4662, 163,
    'Aquarius', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Cruel Summer', 'Taylor Swift', 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=900&h=1200&fit=crop&q=85',
    ARRAY['Yoga', 'Travel', 'Podcasts', 'Coffee', 'Design', 'Stand-up Comedy']::text[], '[{"question":"The best trip I ever took was","answer":"Two weeks in Kyoto eating convenience-store egg sandwiches and hiking bamboo trails."}]'::jsonb, true, false,
    now() - interval '73 minutes', true, false, 18, 45, 80, ARRAY['travelers', 'coffee-date', 'fitness']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Omar Hassan (omar)
  select id into v_uid from auth.users where lower(email) = lower('omar.hassan@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000017'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'omar.hassan@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Omar Hassan"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'omar.hassan@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'omar.hassan@seed.tinderclone.app', 'Omar Hassan', '1994-12-16'::date,
    'Man', 'everyone', 'Venture analyst, amateur chef, and hopeless romantic who still makes real dinner reservations. Bonus points if you speak another language.',
    'Principal', 'Sequoia Arc', 'Wharton',
    'San Francisco', 37.7916, -122.4044, 182,
    'Sagittarius', 'On special occasions', 'Non-smoker', 'Often', 'Long-term partner',
    'Location', 'Khalid', 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=900&h=1200&fit=crop&q=85',
    ARRAY['Cooking', 'Travel', 'Reading', 'Architecture', 'Live Music', 'Tennis']::text[], '[{"question":"We''ll get along if","answer":"You''d rather take a two-hour dinner walk than stare at a phone."}]'::jsonb, true, false,
    now() - interval '88 minutes', true, false, 18, 45, 80, ARRAY['serious-daters', 'foodies', 'travelers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Sage Kim (sage)
  select id into v_uid from auth.users where lower(email) = lower('sage.rivera@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000018'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'sage.rivera@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Sage Kim"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'sage.rivera@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'sage.rivera@seed.tinderclone.app', 'Sage Kim', '2000-09-05'::date,
    'Non-binary', 'everyone', 'Botanical illustrator & community garden regular. Looking for slow mornings, weird indie films, and somebody to share headphones with.',
    'Illustrator', 'Chronicle Books', 'CCA',
    'Oakland', 37.8272, -122.2913, 170,
    'Virgo', 'Sober curious', 'Non-smoker', 'Sometimes', 'Long-term, open to short',
    'Motion Sickness', 'Phoebe Bridgers', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&h=1200&fit=crop&q=85',
    ARRAY['Art Galleries', 'Indie Film', 'Specialty Tea', 'Thrifting', 'Cats', 'Reading']::text[], '[{"question":"A perfect Sunday looks like","answer":"Watering the garden, sketching in the sun, and baking cardamom buns."}]'::jsonb, false, false,
    now() - interval '95 minutes', true, false, 18, 45, 80, ARRAY['creative-minds', 'coffee-date', 'music-lovers']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Lucas Meyer (lucas)
  select id into v_uid from auth.users where lower(email) = lower('lucas.meyer@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000019'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'lucas.meyer@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Lucas Meyer"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'lucas.meyer@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'lucas.meyer@seed.tinderclone.app', 'Lucas Meyer', '1996-04-28'::date,
    'Man', 'everyone', 'Software architect & weekend paraglider. If I''m not fixing a bug I''m probably in Tahoe or testing a new taco truck.',
    'Staff Engineer', 'Datadog', 'ETH Zurich',
    'San Francisco', 37.7852, -122.4357, 188,
    'Taurus', 'Socially on weekends', 'Non-smoker', 'Often', 'Short-term, open to long',
    'Intro', 'The xx', 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=900&h=1200&fit=crop&q=85',
    ARRAY['Hiking', 'Road Trips', 'Street Food', 'Climbing', 'Photography', 'Travel']::text[], '[{"question":"Currently obsessed with","answer":"Backpacking Yosemite loops and finding the crispiest fish tacos on Highway 1."}]'::jsonb, true, false,
    now() - interval '112 minutes', true, false, 18, 45, 80, ARRAY['fitness', 'travelers', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Isabella Rossi (isabella)
  select id into v_uid from auth.users where lower(email) = lower('isabella.rossi@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000020'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'isabella.rossi@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Isabella Rossi"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'isabella.rossi@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'isabella.rossi@seed.tinderclone.app', 'Isabella Rossi', '1998-02-17'::date,
    'Woman', 'everyone', 'Fashion buyer with an obsession for espresso martinis, coastal road trips, and golden hour rooftops. Take me somewhere with great acoustics.',
    'Fashion Buyer', 'Everlane', 'FIT',
    'San Francisco', 37.788, -122.4075, 170,
    'Aquarius', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Levitating', 'Dua Lipa', 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=900&h=1200&fit=crop&q=85',
    ARRAY['Travel', 'Live Music', 'Natural Wine', 'Pilates', 'Thrifting', 'Photography']::text[], '[{"question":"I''ll fall for you if","answer":"You plan a surprise date and have an unbeatable taste in restaurants."}]'::jsonb, true, false,
    now() - interval '120 minutes', true, false, 18, 45, 80, ARRAY['night-owls', 'music-lovers', 'travelers', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1484950763426-56b5bf172dbb?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Teo Nakamura (teo)
  select id into v_uid from auth.users where lower(email) = lower('teo.nakamura@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000021'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'teo.nakamura@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Teo Nakamura"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'teo.nakamura@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'teo.nakamura@seed.tinderclone.app', 'Teo Nakamura', '1997-06-02'::date,
    'Man', 'everyone', 'Creative coder, modular synth tinkerer, and night-market regular. Always looking for late-night pho or someone to trade playlists with.',
    'Creative Technologist', 'Adobe', 'CMU',
    'San Francisco', 37.777, -122.397, 177,
    'Gemini', 'Socially on weekends', 'Non-smoker', 'Sometimes', 'Short-term, open to long',
    'Losing You', 'Solange', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900&h=1200&fit=crop&q=85',
    ARRAY['Live Music', 'Design', 'Street Food', 'Vinyl Records', 'Indie Film', 'Coffee']::text[], '[{"question":"My green flag is","answer":"I''ll build you a custom playlist in 20 minutes flat."}]'::jsonb, false, false,
    now() - interval '140 minutes', true, false, 18, 45, 80, ARRAY['music-lovers', 'night-owls', 'creative-minds']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1530268729831-4b0b9e170218?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Camille Laurent (camille)
  select id into v_uid from auth.users where lower(email) = lower('camille.laurent@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000022'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'camille.laurent@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Camille Laurent"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'camille.laurent@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'camille.laurent@seed.tinderclone.app', 'Camille Laurent', '1996-10-19'::date,
    'Woman', 'everyone', 'Biotech strategist by day, stand-up comedy regular by night. Fluent in sarcasm, French, and ordering too many appetizers.',
    'Strategy Lead', 'Genentech', 'Columbia',
    'San Francisco', 37.7652, -122.4055, 167,
    'Libra', 'Socially on weekends', 'Non-smoker', 'Often', 'Long-term partner',
    'Dreams', 'Fleetwood Mac', 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=900&h=1200&fit=crop&q=85',
    ARRAY['Stand-up Comedy', 'Natural Wine', 'Running', 'Travel', 'Reading', 'Trivia Nights']::text[], '[{"question":"Two truths and a lie","answer":"I''ve done an open mic in Paris, I own zero black shirts, I ran Bay to Breakers in a lobster suit."}]'::jsonb, true, false,
    now() - interval '155 minutes', true, false, 18, 45, 80, ARRAY['serious-daters', 'night-owls', 'foodies']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=900&h=1200&fit=crop&q=85', 2, false);

  -- Mateo Silva (mateo)
  select id into v_uid from auth.users where lower(email) = lower('mateo.silva@seed.tinderclone.app') limit 1;
  if v_uid is null then
    v_uid := '10000000-0000-4000-8000-000000000023'::uuid;
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'mateo.silva@seed.tinderclone.app', v_seed_pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"Mateo Silva"}'::jsonb, now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'mateo.silva@seed.tinderclone.app', 'email_verified', true),
      'email', v_uid::text, now(), now(), now()
    ) on conflict do nothing;
  end if;
  insert into public.profiles (
    id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
    city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
    anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
    last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
  ) values (
    v_uid, 'mateo.silva@seed.tinderclone.app', 'Mateo Silva', '1999-05-07'::date,
    'Man', 'everyone', 'Roaster & green-coffee buyer who spends half the year chasing harvests in Colombia and the other half chasing swells in Pacifica.',
    'Coffee Roaster', 'Sightglass', 'San Francisco State',
    'Pacifica', 37.6138, -122.4869, 179,
    'Taurus', 'On special occasions', 'Non-smoker', 'Often', 'Long-term, open to short',
    'Sunset Lover', 'Petit Biscuit', 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900&h=1200&fit=crop&q=85',
    ARRAY['Coffee', 'Surfing', 'Travel', 'Road Trips', 'Cooking', 'Dogs']::text[], '[{"question":"The quickest way to my heart is","answer":"Dawn patrol surf followed by a cortado and a warm almond croissant."}]'::jsonb, true, false,
    now() - interval '180 minutes', true, false, 18, 45, 80, ARRAY['coffee-date', 'travelers', 'fitness']::text[]
  ) on conflict (id) do update set
    display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
    company = excluded.company, school = excluded.school, city = excluded.city,
    anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
    anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
    prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
    last_active_at = excluded.last_active_at, updated_at = now();
  delete from public.profile_photos where profile_id = v_uid;
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=900&h=1200&fit=crop&crop=faces&q=85', 0, true);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1514315384763-ba401779410f?w=900&h=1200&fit=crop&q=85', 1, false);
  insert into public.profile_photos (profile_id, url, position, is_primary) values (v_uid, 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=900&h=1200&fit=crop&q=85', 2, false);

  -- 6 Pre-seeded incoming likes & superlikes on demo user
  select id into v_other_id from auth.users where lower(email) = lower('maya.chen@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'superlike', now() - interval '12 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('liam.park@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'superlike', now() - interval '34 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('elena.morales@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'like', now() - interval '56 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('noah.bennett@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'like', now() - interval '78 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('priya.nair@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'like', now() - interval '100 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('zoe.takahashi@seed.tinderclone.app') limit 1;
  if v_other_id is not null and not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_other_id) then
    insert into public.swipes (swiper_id, target_id, action, created_at)
    values (v_other_id, v_demo_id, 'like', now() - interval '122 minutes')
    on conflict (swiper_id, target_id) do update set action = excluded.action;
  end if;

  -- 4 Pre-seeded matches & conversations
  select id into v_other_id from auth.users where lower(email) = lower('sofia.alvarez@seed.tinderclone.app') limit 1;
  if v_other_id is not null then
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_demo_id, v_other_id, 'superlike', now() - interval '46 hours') on conflict (swiper_id, target_id) do nothing;
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_other_id, v_demo_id, 'like', now() - interval '47 hours') on conflict (swiper_id, target_id) do nothing;
    v_ua := least(v_demo_id, v_other_id);
    v_ub := greatest(v_demo_id, v_other_id);
    insert into public.matches (user_a, user_b, matched_by_action, created_at, unmatched_at)
    values (v_ua, v_ub, 'superlike', now() - interval '46 hours', null)
    on conflict (user_a, user_b) do update set unmatched_at = null returning id into v_match_id;
    select count(*) into v_msg_count from public.messages where match_id = v_match_id;
    if v_msg_count = 0 then
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Okay your Lisbon tile wall story immediately sold me. Favorite spot there?', 'text', now() - interval '2600 minutes', now() - interval '2598 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Hands down Alfama at 7 AM before the trams fill up! And Pastéis de Belém is actually worth the hype.', 'text', now() - interval '2540 minutes', now() - interval '2538 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Noted for my next flight. Meanwhile, best taco in the Mission—settle this for me.', 'text', now() - interval '1800 minutes', now() - interval '1798 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Taqueria El Farolito at midnight, zero hesitation. Unless we''re going classy, then Loló.', 'text', now() - interval '1750 minutes', now() - interval '1748 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Respectable answer. Pour-over at Four Barrel and a gallery walk this Saturday?', 'text', now() - interval '210 minutes', now() - interval '208 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'You had me at Four Barrel! 11 AM works great—I''ll bring my film camera.', 'text', now() - interval '185 minutes', now() - interval '183 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Locked in. I''ll try not to bore you with my vinyl opinions.', 'text', now() - interval '140 minutes', now() - interval '138 minutes');
    end if;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('marcus.cole@seed.tinderclone.app') limit 1;
  if v_other_id is not null then
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_demo_id, v_other_id, 'like', now() - interval '20 hours') on conflict (swiper_id, target_id) do nothing;
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_other_id, v_demo_id, 'like', now() - interval '21 hours') on conflict (swiper_id, target_id) do nothing;
    v_ua := least(v_demo_id, v_other_id);
    v_ub := greatest(v_demo_id, v_other_id);
    insert into public.matches (user_a, user_b, matched_by_action, created_at, unmatched_at)
    values (v_ua, v_ub, 'like', now() - interval '20 hours', null)
    on conflict (user_a, user_b) do update set unmatched_at = null returning id into v_match_id;
    select count(*) into v_msg_count from public.messages where match_id = v_match_id;
    if v_msg_count = 0 then
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Electric Feel as your anthem? Strong pick. Ever catch MGMT live?', 'text', now() - interval '980 minutes', now() - interval '978 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Yes! Twice—and the second show was pure chaos in the best way.', 'text', now() - interval '920 minutes', now() - interval '918 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Jealous. Also there''s a secret jazz trio playing in North Beach Friday night if you''re free!', 'text', now() - interval '45 minutes', NULL);
    end if;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('hannah.lindqvist@seed.tinderclone.app') limit 1;
  if v_other_id is not null then
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_demo_id, v_other_id, 'like', now() - interval '5 hours') on conflict (swiper_id, target_id) do nothing;
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_other_id, v_demo_id, 'like', now() - interval '6 hours') on conflict (swiper_id, target_id) do nothing;
    v_ua := least(v_demo_id, v_other_id);
    v_ub := greatest(v_demo_id, v_other_id);
    insert into public.matches (user_a, user_b, matched_by_action, created_at, unmatched_at)
    values (v_ua, v_ub, 'like', now() - interval '5 hours', null)
    on conflict (user_a, user_b) do update set unmatched_at = null returning id into v_match_id;
  end if;
  select id into v_other_id from auth.users where lower(email) = lower('devon.brooks@seed.tinderclone.app') limit 1;
  if v_other_id is not null then
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_demo_id, v_other_id, 'like', now() - interval '72 hours') on conflict (swiper_id, target_id) do nothing;
    insert into public.swipes (swiper_id, target_id, action, created_at) values (v_other_id, v_demo_id, 'like', now() - interval '73 hours') on conflict (swiper_id, target_id) do nothing;
    v_ua := least(v_demo_id, v_other_id);
    v_ub := greatest(v_demo_id, v_other_id);
    insert into public.matches (user_a, user_b, matched_by_action, created_at, unmatched_at)
    values (v_ua, v_ub, 'like', now() - interval '72 hours', null)
    on conflict (user_a, user_b) do update set unmatched_at = null returning id into v_match_id;
    select count(*) into v_msg_count from public.messages where match_id = v_match_id;
    if v_msg_count = 0 then
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Important question: what''s your unbeatable 1 AM karaoke track?', 'text', now() - interval '3100 minutes', now() - interval '3098 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Mr. Brightside obviously, but I can pull off Toxic by Britney if the crowd commits.', 'text', now() - interval '3040 minutes', now() - interval '3038 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_demo_id, 'Incredible range. You''re officially recruited for the next trivia + karaoke night.', 'text', now() - interval '2980 minutes', now() - interval '2978 minutes');
      insert into public.messages (match_id, sender_id, body, kind, created_at, read_at) values (v_match_id, v_other_id, 'Sign me up! Just promise there''s ramen afterward.', 'text', now() - interval '2950 minutes', now() - interval '2948 minutes');
    end if;
  end if;
end $$;

reset search_path;
