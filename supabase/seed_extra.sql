-- Tinder Web Replica - Extra 12 Profiles Seed (23 -> 35 total, 10 likes, 7 matches)
-- Safe and idempotent to run multiple times via Supabase SQL Editor or MCP execute_sql.

create extension if not exists pgcrypto;
set search_path = public, extensions, auth;

do $$
declare
  v_demo_id uuid;
  v_uid uuid;
  v_other_id uuid;
  v_match_id uuid;
  v_ua uuid;
  v_ub uuid;
  v_msg_count integer;
  v_like_idx integer := 6;
  v_demo_pw text := crypt('TinderDemo2026!', gen_salt('bf'));
  v_seed_pw text := crypt('TinderSeed2026!#NoLogin', gen_salt('bf'));
  r record;
  m record;
  msg record;
  v_photo_url text;
  v_photo_idx integer;
  v_profiles jsonb := '[{"id":"10000000-0000-4000-8000-000000000024","email":"aria.patel@seed.tinderclone.app","is_demo":false,"display_name":"Aria Patel","birth_date":"2001-03-19","gender":"Woman","interested_in":"everyone","bio":"Ballet instructor & indie bookstore regular. I''ll trade you a good coffee recommendation for your favorite rainy-day novel.","job_title":"Ballet Instructor","company":"SF Dance Loft","school":"Juilliard","city":"San Francisco","latitude":37.7712,"longitude":-122.4418,"height_cm":166,"zodiac":"Pisces","drinking":"On special occasions","smoking":"Non-smoker","workout":"Everyday","looking_for":"Long-term partner","anthem_title":"Clair de Lune","anthem_artist":"Claude Debussy","anthem_cover_url":"https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=900&h=1200&fit=crop&q=85","interests":["Reading","Pilates","Coffee","Art Galleries","Specialty Tea","Travel"],"prompts":[{"question":"The quickest way to my heart is","answer":"An aisle seat to a matinee, a warm matcha latte, and remembering small details."}],"verified":true,"explore_tags":["serious-daters","fitness","coffee-date"],"photos":["https://images.unsplash.com/photo-1521119989659-a83eee488004?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1518611012118-696072aa579a?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&h=1200&fit=crop&q=85"],"minutes_ago":7,"pre_liked":"superlike"},{"id":"10000000-0000-4000-8000-000000000025","email":"rafael.cruz@seed.tinderclone.app","is_demo":false,"display_name":"Rafael Cruz","birth_date":"1997-08-14","gender":"Man","interested_in":"everyone","bio":"Sous chef obsessed with handmade tortillas, late-night salsa socials, and natural orange wine. Tell me your death-row meal.","job_title":"Sous Chef","company":"Comal","school":"Cal State East Bay","city":"Oakland","latitude":37.8065,"longitude":-122.268,"height_cm":181,"zodiac":"Leo","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Often","looking_for":"Long-term, open to short","anthem_title":"Tití Me Preguntó","anthem_artist":"Bad Bunny","anthem_cover_url":"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900&h=1200&fit=crop&q=85","interests":["Cooking","Street Food","Natural Wine","Live Music","Travel","Road Trips"],"prompts":[{"question":"My most controversial food opinion is","answer":"Crispy rice is always better than the dish sitting on top of it."}],"verified":true,"explore_tags":["foodies","night-owls","music-lovers"],"photos":["https://images.unsplash.com/photo-1463453091185-61582044d556?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=900&h=1200&fit=crop&q=85"],"minutes_ago":16,"pre_liked":"like"},{"id":"10000000-0000-4000-8000-000000000026","email":"chloe.mercer@seed.tinderclone.app","is_demo":false,"display_name":"Chloe Mercer","birth_date":"2003-04-02","gender":"Woman","interested_in":"everyone","bio":"Environmental engineer shooting 35mm film everywhere I go. Looking for someone to chase fog lines over Marin Headlands.","job_title":"Environmental Engineer","company":"Ramboll","school":"UC Berkeley","city":"Berkeley","latitude":37.8688,"longitude":-122.263,"height_cm":169,"zodiac":"Aries","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Often","looking_for":"Short-term, open to long","anthem_title":"Riptide","anthem_artist":"Vance Joy","anthem_cover_url":"https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=900&h=1200&fit=crop&q=85","interests":["Photography","Hiking","Travel","Thrifting","Coffee","Indie Film"],"prompts":[{"question":"You should leave a comment if","answer":"You still develop film or know a secret overlook before sunset."}],"verified":true,"explore_tags":["creative-minds","travelers","fitness"],"photos":["https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&h=1200&fit=crop&q=85"],"minutes_ago":24,"pre_liked":"like"},{"id":"10000000-0000-4000-8000-000000000027","email":"jules.fontaine@seed.tinderclone.app","is_demo":false,"display_name":"Jules Fontaine","birth_date":"1999-09-11","gender":"Non-binary","interested_in":"everyone","bio":"Ceramicist running a tiny tea bar in the Sunset. Always making room on the kiln shelf for someone with good playlists.","job_title":"Founder & Ceramicist","company":"Kiln & Leaf","school":"SFAI","city":"San Francisco","latitude":37.7595,"longitude":-122.495,"height_cm":174,"zodiac":"Virgo","drinking":"Sober curious","smoking":"Non-smoker","workout":"Sometimes","looking_for":"Long-term, open to short","anthem_title":"Sunflower","anthem_artist":"Rex Orange County","anthem_cover_url":"https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=900&h=1200&fit=crop&q=85","interests":["Specialty Tea","Art Galleries","Design","Coffee","Vinyl Records","Street Food"],"prompts":[{"question":"A perfect Sunday looks like","answer":"Throwing bowls in the morning, oolong flights in the afternoon, dim sum after."}],"verified":true,"explore_tags":["creative-minds","coffee-date","foodies"],"photos":["https://images.unsplash.com/photo-1496440737103-cd596325d314?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900&h=1200&fit=crop&q=85"],"minutes_ago":31,"pre_liked":"like"},{"id":"10000000-0000-4000-8000-000000000028","email":"nadia.almansoor@seed.tinderclone.app","is_demo":false,"display_name":"Nadia Al-Mansoor","birth_date":"1998-06-21","gender":"Woman","interested_in":"everyone","bio":"Product manager training for Berlin Marathon, fueled by pistachio croissants and overly competitive board game nights.","job_title":"Product Manager","company":"Notion","school":"Carnegie Mellon","city":"San Francisco","latitude":37.7815,"longitude":-122.4112,"height_cm":167,"zodiac":"Gemini","drinking":"On special occasions","smoking":"Non-smoker","workout":"Everyday","looking_for":"Long-term partner","anthem_title":"Blinding Lights","anthem_artist":"The Weeknd","anthem_cover_url":"https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900&h=1200&fit=crop&q=85","interests":["Running","Board Games","Travel","Coffee","Podcasts","Cooking"],"prompts":[{"question":"I''m overly competitive about","answer":"Split times on Embarcadero and naming every European capital in 60 seconds."}],"verified":true,"explore_tags":["fitness","serious-daters","travelers","coffee-date"],"photos":["https://images.unsplash.com/photo-1504439904031-93ded9f93e4e?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1517649763962-0c623066013b?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&h=1200&fit=crop&q=85"],"minutes_ago":5,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000029","email":"kai.watanabe@seed.tinderclone.app","is_demo":false,"display_name":"Kai Watanabe","birth_date":"2000-01-30","gender":"Man","interested_in":"everyone","bio":"Surf instructor by sunrise, jazz guitarist by sunset. Looking for spontaneous taco runs and somebody who sings off-key in the car.","job_title":"Surf Coach","company":"Headlands Surf Co.","school":"UC Santa Barbara","city":"Sausalito","latitude":37.8562,"longitude":-122.481,"height_cm":180,"zodiac":"Aquarius","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Everyday","looking_for":"Long-term, open to short","anthem_title":"Best Part","anthem_artist":"Daniel Caesar","anthem_cover_url":"https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&h=1200&fit=crop&q=85","interests":["Surfing","Live Music","Coffee","Road Trips","Vinyl Records","Street Food"],"prompts":[{"question":"We''ll get along if","answer":"You never say no to an iced coffee detour after the beach."}],"verified":true,"explore_tags":["music-lovers","fitness","coffee-date","travelers"],"photos":["https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900&h=1200&fit=crop&q=85"],"minutes_ago":8,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000030","email":"tessa.gallagher@seed.tinderclone.app","is_demo":false,"display_name":"Tessa Gallagher","birth_date":"1996-11-08","gender":"Woman","interested_in":"everyone","bio":"Pediatric OT trying to visit every national park before 35 (27 down!). Bring snacks and strong playlist energy.","job_title":"Occupational Therapist","company":"Stanford Health","school":"University of Michigan","city":"Palo Alto","latitude":37.4419,"longitude":-122.143,"height_cm":172,"zodiac":"Scorpio","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Often","looking_for":"Long-term partner","anthem_title":"Stick Season","anthem_artist":"Noah Kahan","anthem_cover_url":"https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=900&h=1200&fit=crop&q=85","interests":["Hiking","Climbing","Travel","Dogs","Reading","Road Trips"],"prompts":[{"question":"The best trip I ever took was","answer":"Five days backpacking Zion and Bryce with zero cell service and unforgettable sunrises."}],"verified":true,"explore_tags":["travelers","serious-daters","fitness"],"photos":["https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1522163182402-834f871fd851?w=900&h=1200&fit=crop&q=85"],"minutes_ago":13,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000031","email":"diego.fernandez@seed.tinderclone.app","is_demo":false,"display_name":"Diego Fernandez","birth_date":"1994-05-23","gender":"Man","interested_in":"everyone","bio":"Architect restoring a 1974 cafe racer in my garage. Equal parts skyline nerd, mezcal collector, and weekend hiker.","job_title":"Senior Architect","company":"Gensler","school":"UT Austin","city":"San Jose","latitude":37.3382,"longitude":-121.8863,"height_cm":184,"zodiac":"Gemini","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Often","looking_for":"Long-term partner","anthem_title":"Do I Wanna Know?","anthem_artist":"Arctic Monkeys","anthem_cover_url":"https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=900&h=1200&fit=crop&q=85","interests":["Architecture","Design","Road Trips","Travel","Natural Wine","Photography"],"prompts":[{"question":"My green flag is","answer":"I''ll sketch a dream floor plan on a cocktail napkin and still pick up the check."}],"verified":true,"explore_tags":["creative-minds","travelers","serious-daters"],"photos":["https://images.unsplash.com/photo-1504593811423-6dd665756598?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=900&h=1200&fit=crop&q=85"],"minutes_ago":48,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000032","email":"keiko.sato@seed.tinderclone.app","is_demo":false,"display_name":"Keiko Sato","birth_date":"2002-07-04","gender":"Woman","interested_in":"everyone","bio":"Motion designer living off midnight ramen, arcade bars, and hyperpop. Looking for somebody to explore every hidden alley in Tokyo someday.","job_title":"Motion Designer","company":"Riot Games","school":"CalArts","city":"San Francisco","latitude":37.783,"longitude":-122.419,"height_cm":161,"zodiac":"Cancer","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Sometimes","looking_for":"Still figuring it out","anthem_title":"Pink Venom","anthem_artist":"BLACKPINK","anthem_cover_url":"https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=900&h=1200&fit=crop&q=85","interests":["Design","Street Food","Karaoke","Indie Film","Thrifting","Travel"],"prompts":[{"question":"Don''t hate me if I","answer":"Spend 20 minutes picking the exact angle for our ramen photo before we eat."}],"verified":false,"explore_tags":["night-owls","creative-minds","foodies"],"photos":["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900&h=1200&fit=crop&q=85"],"minutes_ago":57,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000033","email":"malik.johnson@seed.tinderclone.app","is_demo":false,"display_name":"Malik Johnson","birth_date":"1995-10-12","gender":"Man","interested_in":"everyone","bio":"Music producer & weekend pickup hoops captain. If you have strong opinions about classic R&B albums, swipe right immediately.","job_title":"Music Producer","company":"Bayline Records","school":"Howard University","city":"Oakland","latitude":37.8105,"longitude":-122.2602,"height_cm":187,"zodiac":"Libra","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Everyday","looking_for":"Long-term, open to short","anthem_title":"Nights","anthem_artist":"Frank Ocean","anthem_cover_url":"https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=900&h=1200&fit=crop&q=85","interests":["Live Music","Vinyl Records","Running","Stand-up Comedy","Street Food","Dogs"],"prompts":[{"question":"Currently obsessed with","answer":"Sampling obscure 70s soul records and finding Oakland''s best smashburger."}],"verified":true,"explore_tags":["music-lovers","fitness","night-owls"],"photos":["https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=900&h=1200&fit=crop&q=85"],"minutes_ago":69,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000034","email":"ruby.oconnor@seed.tinderclone.app","is_demo":false,"display_name":"Ruby O''Connor","birth_date":"2004-02-26","gender":"Woman","interested_in":"everyone","bio":"Culinary student & foster dog mom to whatever fluffy chaos needs a couch this week. Tell me your favorite brunch spot.","job_title":"Culinary Student","company":"SF Cooking School","school":"SF Cooking School","city":"San Francisco","latitude":37.7525,"longitude":-122.4184,"height_cm":164,"zodiac":"Pisces","drinking":"Socially on weekends","smoking":"Non-smoker","workout":"Sometimes","looking_for":"Short-term, open to long","anthem_title":"Espresso","anthem_artist":"Sabrina Carpenter","anthem_cover_url":"https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=900&h=1200&fit=crop&q=85","interests":["Cooking","Dogs","Coffee","Street Food","Travel","Trivia Nights"],"prompts":[{"question":"Two truths and a lie","answer":"I''ve fostered 11 puppies, I burnt water once in class, I make killer gnocchi from scratch."}],"verified":true,"explore_tags":["foodies","coffee-date","travelers"],"photos":["https://images.unsplash.com/photo-1506863530036-1efeddceb993?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=900&h=1200&fit=crop&q=85"],"minutes_ago":78,"pre_liked":null},{"id":"10000000-0000-4000-8000-000000000035","email":"ben.takahashi@seed.tinderclone.app","is_demo":false,"display_name":"Ben Takahashi","birth_date":"1992-07-17","gender":"Man","interested_in":"everyone","bio":"Data scientist & weekend mountaineer. Equally happy climbing Half Dome or hosting an overly ambitious homemade ramen night.","job_title":"Staff Data Scientist","company":"Spotify","school":"Stanford","city":"Burlingame","latitude":37.5841,"longitude":-122.3661,"height_cm":178,"zodiac":"Cancer","drinking":"On special occasions","smoking":"Non-smoker","workout":"Often","looking_for":"Long-term partner","anthem_title":"Everything In Its Right Place","anthem_artist":"Radiohead","anthem_cover_url":"https://images.unsplash.com/photo-1528892952291-009c663ce843?w=900&h=1200&fit=crop&q=85","interests":["Hiking","Cooking","Travel","Live Music","Reading","Photography"],"prompts":[{"question":"I''ll fall for you if","answer":"You wake up early for trailheads without complaining and love spicy food."}],"verified":true,"explore_tags":["fitness","serious-daters","travelers"],"photos":["https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=900&h=1200&fit=crop&crop=faces&q=85","https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=900&h=1200&fit=crop&q=85","https://images.unsplash.com/photo-1501426026826-31c667bdf23d?w=900&h=1200&fit=crop&q=85"],"minutes_ago":102,"pre_liked":null}]'::jsonb;
  v_matches jsonb := '[{"email":"nadia.almansoor@seed.tinderclone.app","action":"superlike","hours_ago":14,"msgs":[{"from":"other","body":"Hold on, you''re a Pisces who takes pour-over seriously? We might need to compare SF coffee rankings.","minutes_ago":760,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Challenge accepted! My top 3 are Saint Frank, Sightglass, and Four Barrel—defend your list.","minutes_ago":720,"read":true,"kind":"text","media_url":null},{"from":"other","body":"Solid lineup, though swapping Four Barrel for Ritual earns bonus points.","minutes_ago":420,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Fair! How about we settle it with a Saturday run + pistachio croissants?","minutes_ago":180,"read":true,"kind":"text","media_url":null},{"from":"other","body":"I''m so down! 9 AM at Ferry Building? Also bringing my Berlin marathon playlist.","minutes_ago":18,"read":false,"kind":"text","media_url":null}]},{"email":"kai.watanabe@seed.tinderclone.app","action":"like","hours_ago":32,"msgs":[{"from":"demo","body":"Dawn patrol + jazz guitar? That sounds like the chillest weekend routine ever.","minutes_ago":1620,"read":true,"kind":"text","media_url":null},{"from":"other","body":"Haha it definitely beats doomscrolling! Do you surf at all or mostly stay dry?","minutes_ago":1580,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Tried twice in Pacifica, wiped out gracefully 14 times, loved every second.","minutes_ago":1200,"read":true,"kind":"text","media_url":null},{"from":"other","body":"Coffee soon?","minutes_ago":620,"read":true,"kind":"gif","media_url":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22200%22%20viewBox%3D%220%200%20320%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bg%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%239A5B3C%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23D99B66%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22320%22%20height%3D%22200%22%20rx%3D%2228%22%20fill%3D%22url(%23bg)%22%2F%3E%3Ccircle%20cx%3D%22272%22%20cy%3D%2240%22%20r%3D%2246%22%20fill%3D%22%23FEF3C7%22%20fill-opacity%3D%220.22%22%2F%3E%3Ccircle%20cx%3D%2248%22%20cy%3D%22170%22%20r%3D%2256%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.14%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2292%22%20font-size%3D%2254%22%20text-anchor%3D%22middle%22%20dominant-baseline%3D%22middle%22%3E%E2%98%95%3C%2Ftext%3E%3Ctext%20x%3D%22160%22%20y%3D%22142%22%20font-family%3D%22Plus%20Jakarta%20Sans%2C%20system-ui%2C%20-apple-system%2C%20sans-serif%22%20font-weight%3D%22800%22%20font-size%3D%2224%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%22-0.4%22%3ECoffee%20soon%3F%3C%2Ftext%3E%3Ctext%20x%3D%22160%22%20y%3D%22168%22%20font-family%3D%22Plus%20Jakarta%20Sans%2C%20system-ui%2C%20-apple-system%2C%20sans-serif%22%20font-weight%3D%22600%22%20font-size%3D%2213%22%20fill%3D%22%23FFFFFF%22%20fill-opacity%3D%220.88%22%20text-anchor%3D%22middle%22%3EFirst%20date%20pitch%3C%2Ftext%3E%3C%2Fsvg%3E"}]},{"email":"tessa.gallagher@seed.tinderclone.app","action":"like","hours_ago":58,"msgs":[{"from":"other","body":"27 national parks down—quick, give me your #1 must-visit park I haven''t done yet!","minutes_ago":3200,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Glacier National Park in September. Going-to-the-Sun Road at dawn is unreal.","minutes_ago":3140,"read":true,"kind":"text","media_url":null},{"from":"other","body":"Glacier is literally #1 on my fall list! Have you hiked Highline Trail?","minutes_ago":2800,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Yes! Saw three mountain goats and ate the best pb&j of my life at the saddle.","minutes_ago":2740,"read":true,"kind":"text","media_url":null},{"from":"other","body":"Okay you''re officially hired as my trip planner. Drinks in Palo Alto or SF this week?","minutes_ago":2100,"read":true,"kind":"text","media_url":null},{"from":"demo","body":"Let''s meet halfway or I''ll drive down—heard there''s a great rooftop patio near University Ave.","minutes_ago":2040,"read":true,"kind":"text","media_url":null}]}]'::jsonb;
begin
  -- Resolve existing demo user (or seed one if running full seed)
  select id into v_demo_id from auth.users where lower(email) = 'demo@tinderclone.app' limit 1;

  for r in
    select * from jsonb_to_recordset(v_profiles) as x(
      id uuid, email text, is_demo boolean, display_name text, birth_date date,
      gender text, interested_in text, bio text, job_title text, company text,
      school text, city text, latitude double precision, longitude double precision,
      height_cm integer, zodiac text, drinking text, smoking text, workout text,
      looking_for text, anthem_title text, anthem_artist text, anthem_cover_url text,
      interests jsonb, prompts jsonb, verified boolean, explore_tags jsonb,
      photos jsonb, minutes_ago integer, pre_liked text
    )
  loop
    select id into v_uid from auth.users where lower(email) = lower(r.email) limit 1;
    if v_uid is null then
      v_uid := r.id;
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, email_change, email_change_token_new, recovery_token
      ) values (
        '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
        r.email, case when r.is_demo then v_demo_pw else v_seed_pw end, now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('display_name', r.display_name), now(), now(),
        '', '', '', ''
      );
      insert into auth.identities (
        id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
      ) values (
        gen_random_uuid(), v_uid,
        jsonb_build_object('sub', v_uid::text, 'email', r.email, 'email_verified', true),
        'email', v_uid::text, now(), now(), now()
      ) on conflict do nothing;
    elsif r.is_demo then
      update auth.users
      set encrypted_password = v_demo_pw, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
      where id = v_uid;
    end if;

    if r.is_demo then
      v_demo_id := v_uid;
    end if;

    insert into public.profiles (
      id, email, display_name, birth_date, gender, interested_in, bio, job_title, company, school,
      city, latitude, longitude, height_cm, zodiac, drinking, smoking, workout, looking_for,
      anthem_title, anthem_artist, anthem_cover_url, interests, prompts, verified, is_demo,
      last_active_at, show_read_receipts, global_mode, min_age, max_age, max_distance_km, explore_tags
    ) values (
      v_uid, r.email, r.display_name, r.birth_date, r.gender, r.interested_in, r.bio, r.job_title, r.company, r.school,
      r.city, r.latitude, r.longitude, r.height_cm, r.zodiac, r.drinking, r.smoking, r.workout, r.looking_for,
      r.anthem_title, r.anthem_artist, r.anthem_cover_url,
      coalesce((select array_agg(v) from jsonb_array_elements_text(r.interests) as v), '{}'::text[]),
      coalesce(r.prompts, '[]'::jsonb), r.verified, r.is_demo,
      now() - make_interval(mins => r.minutes_ago), true, false, 18, 45, 80,
      coalesce((select array_agg(v) from jsonb_array_elements_text(r.explore_tags) as v), '{}'::text[])
    ) on conflict (id) do update set
      display_name = excluded.display_name, bio = excluded.bio, job_title = excluded.job_title,
      company = excluded.company, school = excluded.school, city = excluded.city,
      anthem_title = excluded.anthem_title, anthem_artist = excluded.anthem_artist,
      anthem_cover_url = excluded.anthem_cover_url, interests = excluded.interests,
      prompts = excluded.prompts, verified = excluded.verified, explore_tags = excluded.explore_tags,
      last_active_at = excluded.last_active_at, updated_at = now();

    delete from public.profile_photos where profile_id = v_uid;
    v_photo_idx := 0;
    for v_photo_url in select value from jsonb_array_elements_text(r.photos) loop
      insert into public.profile_photos (profile_id, url, position, is_primary)
      values (v_uid, v_photo_url, v_photo_idx, v_photo_idx = 0);
      v_photo_idx := v_photo_idx + 1;
    end loop;

    if r.pre_liked is not null and v_demo_id is not null and v_uid <> v_demo_id then
      if not exists (select 1 from public.swipes where swiper_id = v_demo_id and target_id = v_uid) then
        insert into public.swipes (swiper_id, target_id, action, created_at)
        values (v_uid, v_demo_id, r.pre_liked, now() - make_interval(mins => (v_like_idx * 17 + 8)))
        on conflict (swiper_id, target_id) do update set action = excluded.action;
      end if;
      v_like_idx := v_like_idx + 1;
    end if;
  end loop;

  if v_demo_id is null then
    raise exception 'Demo user demo@tinderclone.app not found';
  end if;

  for m in
    select * from jsonb_to_recordset(v_matches) as x(
      email text, action text, hours_ago integer, msgs jsonb
    )
  loop
    select id into v_other_id from auth.users where lower(email) = lower(m.email) limit 1;
    if v_other_id is not null then
      insert into public.swipes (swiper_id, target_id, action, created_at)
      values (v_demo_id, v_other_id, m.action, now() - make_interval(hours => m.hours_ago))
      on conflict (swiper_id, target_id) do nothing;
      insert into public.swipes (swiper_id, target_id, action, created_at)
      values (v_other_id, v_demo_id, 'like', now() - make_interval(hours => m.hours_ago + 1))
      on conflict (swiper_id, target_id) do nothing;

      v_ua := least(v_demo_id, v_other_id);
      v_ub := greatest(v_demo_id, v_other_id);
      insert into public.matches (user_a, user_b, matched_by_action, created_at, unmatched_at)
      values (v_ua, v_ub, m.action, now() - make_interval(hours => m.hours_ago), null)
      on conflict (user_a, user_b) do update set unmatched_at = null
      returning id into v_match_id;

      if jsonb_array_length(coalesce(m.msgs, '[]'::jsonb)) > 0 then
        select count(*) into v_msg_count from public.messages where match_id = v_match_id;
        if v_msg_count = 0 then
          for msg in
            select * from jsonb_to_recordset(m.msgs) as y(
              "from" text, body text, minutes_ago integer, read boolean, kind text, media_url text
            )
          loop
            insert into public.messages (match_id, sender_id, body, kind, media_url, created_at, read_at)
            values (
              v_match_id,
              case when msg."from" = 'demo' then v_demo_id else v_other_id end,
              msg.body,
              coalesce(msg.kind, 'text'),
              msg.media_url,
              now() - make_interval(mins => msg.minutes_ago),
              case when msg.read then now() - make_interval(mins => greatest(1, msg.minutes_ago - 2)) else null end
            );
          end loop;
        end if;
      end if;
    end if;
  end loop;
end $$;

reset search_path;
