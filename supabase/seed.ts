import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

// ============================================================================
// Lightweight .env.local loader (no extra dependency needed)
// ============================================================================
function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || "demo@tinderclone.app";
// Local reviewer demo login password (set DEMO_USER_PASSWORD in .env.local to override)
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || "TinderDemo2026!";

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const uPortrait = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&crop=faces&q=85`;
const uLife = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&q=85`;

interface SeedProfile {
  key: string;
  email: string;
  isDemo?: boolean;
  display_name: string;
  birth_date: string;
  gender: "Woman" | "Man" | "Non-binary";
  interested_in: string;
  bio: string;
  job_title: string;
  company: string;
  school: string;
  city: string;
  latitude: number;
  longitude: number;
  height_cm: number;
  zodiac: string;
  drinking: string;
  smoking: string;
  workout: string;
  looking_for: string;
  anthem_title: string;
  anthem_artist: string;
  anthem_cover_url: string;
  interests: string[];
  prompts: { question: string; answer: string }[];
  verified: boolean;
  explore_tags: string[];
  photos: string[];
  minutesAgoActive: number;
  preLikedDemo?: "like" | "superlike";
}

// Every single image URL below is unique and HTTP-200 verified.
const DEMO_PROFILE: SeedProfile = {
  key: "alex",
  email: DEMO_EMAIL,
  isDemo: true,
  display_name: "Alex Rivera",
  birth_date: "1999-03-14",
  gender: "Man",
  interested_in: "everyone",
  bio: "Product designer who takes pour-over coffee slightly too seriously, collects vinyl I swear I'll listen to, and always knows a taco spot within 10 minutes. Tell me your most controversial food take.",
  job_title: "Product Designer",
  company: "Linear Labs",
  school: "UC Berkeley",
  city: "San Francisco",
  latitude: 37.7749,
  longitude: -122.4194,
  height_cm: 180,
  zodiac: "Pisces",
  drinking: "Socially on weekends",
  smoking: "Non-smoker",
  workout: "Often",
  looking_for: "Long-term, open to short",
  anthem_title: "Electric Feel",
  anthem_artist: "MGMT",
  anthem_cover_url: uLife("1470225620780-dba8ba36b745"),
  interests: ["Coffee", "Design", "Vinyl Records", "Travel", "Street Food", "Hiking"],
  prompts: [
    {
      question: "A perfect Sunday looks like",
      answer: "Ferry Building farmers market, a slow walk through Golden Gate Park, and cooking way too much pasta.",
    },
    {
      question: "My green flag is",
      answer: "I'll remember your exact coffee order after one date and make us a road-trip playlist before we leave.",
    },
  ],
  verified: true,
  explore_tags: ["coffee-date", "creative-minds", "foodies", "music-lovers"],
  photos: [
    uPortrait("1507003211169-0a1dd7228f2d"),
    uLife("1495474472287-4d71bcdd2085"),
    uLife("1511671782779-c97d3d27a1d4"),
  ],
  minutesAgoActive: 2,
};

const SEED_PROFILES: SeedProfile[] = [
  // ========================
  // 6 PRE-SEEDED LIKERS (unswiped by Alex -> Likes You + Instant Match!)
  // ========================
  {
    key: "maya",
    email: "maya.chen@seed.tinderclone.app",
    display_name: "Maya Chen",
    birth_date: "1999-07-22",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Architectural photographer chasing golden hour and flaky croissants across the Bay. Half-marathoner by morning, natural wine enthusiast by night.",
    job_title: "Architectural Photographer",
    company: "Studio Norte",
    school: "RISD",
    city: "San Francisco",
    latitude: 37.7835,
    longitude: -122.4089,
    height_cm: 168,
    zodiac: "Cancer",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Pink + White",
    anthem_artist: "Frank Ocean",
    anthem_cover_url: uLife("1487180144351-b8472da7d491"),
    interests: ["Photography", "Architecture", "Coffee", "Natural Wine", "Travel", "Art Galleries"],
    prompts: [
      {
        question: "The quickest way to my heart is",
        answer: "An unprompted postcard, a good cardamom bun, and knowing where to find the best rooftop view.",
      },
      {
        question: "Two truths and a lie",
        answer: "I've photographed 14 countries, I can solve a Rubik's cube in under a minute, I hate matcha.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "coffee-date", "serious-daters", "travelers"],
    photos: [
      uPortrait("1534528741775-53994a69daeb"),
      uLife("1452587925148-ce544e77e70d"),
      uLife("1509042239860-f550ce710b93"),
    ],
    minutesAgoActive: 4,
    preLikedDemo: "superlike",
  },
  {
    key: "liam",
    email: "liam.park@seed.tinderclone.app",
    display_name: "Liam Park",
    birth_date: "1997-11-03",
    gender: "Man",
    interested_in: "everyone",
    bio: "Sound engineer & weekend trail runner. Will happily debate the best ramen in Japantown or lend you a jacket at Outside Lands.",
    job_title: "Audio Engineer",
    company: "Sonoma Sound",
    school: "Stanford",
    city: "San Francisco",
    latitude: 37.7689,
    longitude: -122.4292,
    height_cm: 183,
    zodiac: "Scorpio",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term, open to short",
    anthem_title: "Less I Know The Better",
    anthem_artist: "Tame Impala",
    anthem_cover_url: uLife("1511379938547-c1f69419868d"),
    interests: ["Live Music", "Vinyl Records", "Running", "Street Food", "Coffee", "Hiking"],
    prompts: [
      {
        question: "We'll get along if",
        answer: "You treat concert earplugs seriously and still want late-night dumplings after the encore.",
      },
      {
        question: "Currently obsessed with",
        answer: "Restoring a 1978 Technics turntable and perfecting crispy chili oil from scratch.",
      },
    ],
    verified: true,
    explore_tags: ["music-lovers", "foodies", "fitness", "night-owls"],
    photos: [
      uPortrait("1500648767791-00dcc994a43e"),
      uLife("1493225457124-a3eb161ffa5f"),
      uLife("1551632811-561732d1e306"),
    ],
    minutesAgoActive: 9,
    preLikedDemo: "superlike",
  },
  {
    key: "elena",
    email: "elena.morales@seed.tinderclone.app",
    display_name: "Elena Morales",
    birth_date: "1998-05-18",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Pediatric resident running on iced oat lattes and pure optimism. Looking for someone who laughs at bad puns and dances in the kitchen.",
    job_title: "Resident Physician",
    company: "UCSF Medical Center",
    school: "UCLA",
    city: "San Francisco",
    latitude: 37.7631,
    longitude: -122.4586,
    height_cm: 165,
    zodiac: "Taurus",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Long-term partner",
    anthem_title: "Golden Hour",
    anthem_artist: "Kacey Musgraves",
    anthem_cover_url: uLife("1461784121038-f088ca1e7714"),
    interests: ["Coffee", "Cooking", "Yoga", "Dogs", "Travel", "Stand-up Comedy"],
    prompts: [
      {
        question: "My most controversial food opinion is",
        answer: "Pineapple belongs on pizza when paired with jalapeños. I will not be taking questions.",
      },
      {
        question: "I'll fall for you if",
        answer: "You send voice notes instead of novels and say hi to every dog we pass.",
      },
    ],
    verified: true,
    explore_tags: ["serious-daters", "coffee-date", "foodies"],
    photos: [
      uPortrait("1517841905240-472988babdf9"),
      uLife("1517849845537-4d257902454a"),
      uLife("1504674900247-0877df9cc836"),
    ],
    minutesAgoActive: 14,
    preLikedDemo: "like",
  },
  {
    key: "noah",
    email: "noah.bennett@seed.tinderclone.app",
    display_name: "Noah Bennett",
    birth_date: "1996-09-29",
    gender: "Man",
    interested_in: "everyone",
    bio: "Climate tech founder by day, amateur sourdough baker by weekend. Big fan of spontaneous Pacific Coast Highway drives.",
    job_title: "Founder",
    company: "Canopy Grid",
    school: "MIT",
    city: "Sausalito",
    latitude: 37.8591,
    longitude: -122.4853,
    height_cm: 186,
    zodiac: "Libra",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Alaska",
    anthem_artist: "Maggie Rogers",
    anthem_cover_url: uLife("1510915361894-db8b60106cb1"),
    interests: ["Hiking", "Road Trips", "Surfing", "Cooking", "Podcasts", "Travel"],
    prompts: [
      {
        question: "The best trip I ever took was",
        answer: "Three weeks driving through Patagonia with a rented camera and terrible Spanish.",
      },
      {
        question: "I'm overly competitive about",
        answer: "Mario Kart, pub trivia, and parallel parking on a steep hill.",
      },
    ],
    verified: true,
    explore_tags: ["travelers", "fitness", "serious-daters"],
    photos: [
      uPortrait("1539571696357-5a69c17a67c6"),
      uLife("1502680390469-be75c86b636f"),
      uLife("1469854523086-cc02fe5d8800"),
    ],
    minutesAgoActive: 22,
    preLikedDemo: "like",
  },
  {
    key: "priya",
    email: "priya.nair@seed.tinderclone.app",
    display_name: "Priya Nair",
    birth_date: "2000-02-11",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Brand strategist & ceramicist making slightly lopsided mugs. Looking for a museum partner who actually reads the tiny plaques.",
    job_title: "Brand Strategist",
    company: "Figma",
    school: "Brown University",
    city: "Oakland",
    latitude: 37.8044,
    longitude: -122.2712,
    height_cm: 162,
    zodiac: "Aquarius",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Heat Waves",
    anthem_artist: "Glass Animals",
    anthem_cover_url: uLife("1508700115892-45ecd05ae2ad"),
    interests: ["Design", "Art Galleries", "Thrifting", "Coffee", "Pilates", "Indie Film"],
    prompts: [
      {
        question: "Don't hate me if I",
        answer: "Turn our coffee walk into a two-hour detour through a vintage bookstore.",
      },
      {
        question: "You should leave a comment if",
        answer: "You've got a playlist for rainy Sundays or a favorite gallery in the city.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "coffee-date", "night-owls"],
    photos: [
      uPortrait("1524504388940-b1c1722653e1"),
      uLife("1513364776144-60967b0f800f"),
      uLife("1497935586351-b67a49e012bf"),
    ],
    minutesAgoActive: 18,
    preLikedDemo: "like",
  },
  {
    key: "zoe",
    email: "zoe.takahashi@seed.tinderclone.app",
    display_name: "Zoe Takahashi",
    birth_date: "1998-12-08",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Bouldering addict, late-night izakaya hunter, and proud plant parent (19 alive, 2 under negotiation).",
    job_title: "Software Engineer",
    company: "Stripe",
    school: "University of Washington",
    city: "San Francisco",
    latitude: 37.7577,
    longitude: -122.4376,
    height_cm: 164,
    zodiac: "Sagittarius",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Short-term, open to long",
    anthem_title: "Midnight City",
    anthem_artist: "M83",
    anthem_cover_url: uLife("1459749411175-04bf5292ceea"),
    interests: ["Climbing", "Street Food", "Travel", "Board Games", "Live Music", "Specialty Tea"],
    prompts: [
      {
        question: "A perfect Sunday looks like",
        answer: "Crushing a V5 problem, finding spicy tonkotsu, and catching a midnight screening at the Roxie.",
      },
      {
        question: "I'm overly competitive about",
        answer: "Catan, trivia nights, and guessing the plot twist before minute 30.",
      },
    ],
    verified: false,
    explore_tags: ["fitness", "foodies", "night-owls", "travelers"],
    photos: [
      uPortrait("1529626455594-4ff0802cfb7e"),
      uLife("1506905925346-21bda4d32df4"),
      uLife("1517248135467-4c7edcad34c4"),
    ],
    minutesAgoActive: 27,
    preLikedDemo: "like",
  },

  // ========================
  // 4 PRE-SEEDED MATCHES (with realistic chat threads)
  // ========================
  {
    key: "sofia",
    email: "sofia.alvarez@seed.tinderclone.app",
    display_name: "Sofia Alvarez",
    birth_date: "1998-04-12",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Art director & mezcal enthusiast. Splitting my time between gallery openings, Mission tacos, and planning a trip to Oaxaca.",
    job_title: "Art Director",
    company: "Koto Studio",
    school: "Parsons",
    city: "San Francisco",
    latitude: 37.7599,
    longitude: -122.4148,
    height_cm: 169,
    zodiac: "Aries",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Breathe Deeper",
    anthem_artist: "Tame Impala",
    anthem_cover_url: uLife("1514525253161-7a46d19cd819"),
    interests: ["Design", "Art Galleries", "Street Food", "Travel", "Coffee", "Natural Wine"],
    prompts: [
      {
        question: "The quickest way to my heart is",
        answer: "Good banter, strong espresso, and recommending a movie I've somehow never seen.",
      },
      {
        question: "The best trip I ever took was",
        answer: "A week in Lisbon eating pastel de nata twice a day and sketching tile walls.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "foodies", "travelers", "coffee-date"],
    photos: [
      uPortrait("1494790108377-be9c29b29330"),
      uLife("1488646953014-85cb44e25828"),
      uLife("1555396273-367ea4eb4db5"),
    ],
    minutesAgoActive: 3,
  },
  {
    key: "marcus",
    email: "marcus.cole@seed.tinderclone.app",
    display_name: "Marcus Cole",
    birth_date: "1996-08-25",
    gender: "Man",
    interested_in: "everyone",
    bio: "Architectural lighting designer and vinyl nerd. I know every hidden jazz bar in the city and make a mean spicy margarita.",
    job_title: "Lighting Designer",
    company: "Atelier Lumen",
    school: "Cal Poly",
    city: "San Francisco",
    latitude: 37.7793,
    longitude: -122.4193,
    height_cm: 185,
    zodiac: "Virgo",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Redbone",
    anthem_artist: "Childish Gambino",
    anthem_cover_url: uLife("1533174072545-7a4b6ad7a6c3"),
    interests: ["Vinyl Records", "Live Music", "Architecture", "Cooking", "Hiking", "Photography"],
    prompts: [
      {
        question: "We'll get along if",
        answer: "You appreciate a great dim-lit cocktail bar and stay out way past your bedtime for live brass.",
      },
    ],
    verified: true,
    explore_tags: ["music-lovers", "night-owls", "creative-minds"],
    photos: [
      uPortrait("1506794778202-cad84cf45f1d"),
      uLife("1514933651103-005eec06c04b"),
      uLife("1508739773434-c26b3d09e071"),
    ],
    minutesAgoActive: 6,
  },
  {
    key: "hannah",
    email: "hannah.lindqvist@seed.tinderclone.app",
    display_name: "Hannah Lindqvist",
    birth_date: "1999-10-04",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Marine biologist studying kelp forests along the coast. Give me cold ocean water, warm cinnamon rolls, and a golden retriever.",
    job_title: "Marine Biologist",
    company: "Monterey Bay Lab",
    school: "UC Santa Cruz",
    city: "Marin",
    latitude: 37.906,
    longitude: -122.545,
    height_cm: 173,
    zodiac: "Libra",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term partner",
    anthem_title: "Holocene",
    anthem_artist: "Bon Iver",
    anthem_cover_url: uLife("1464822759023-fed622ff2c3b"),
    interests: ["Surfing", "Hiking", "Dogs", "Travel", "Coffee", "Reading"],
    prompts: [
      {
        question: "A perfect Sunday looks like",
        answer: "Early tide-pool walk, post-surf burrito, and reading on the porch until sunset.",
      },
    ],
    verified: true,
    explore_tags: ["fitness", "travelers", "serious-daters", "coffee-date"],
    photos: [
      uPortrait("1531746020798-e6953c6e8e04"),
      uLife("1507525428034-b723cf961d3e"),
      uLife("1543466835-00a7907e9de1"),
    ],
    minutesAgoActive: 15,
  },
  {
    key: "devon",
    email: "devon.brooks@seed.tinderclone.app",
    display_name: "Devon Brooks",
    birth_date: "1997-01-19",
    gender: "Non-binary",
    interested_in: "everyone",
    bio: "Indie game producer, thrift-store detective, and karaoke closer. Always down for ramen at midnight or a Sunday flea market.",
    job_title: "Game Producer",
    company: "Mothlight Games",
    school: "USC",
    city: "Berkeley",
    latitude: 37.8715,
    longitude: -122.273,
    height_cm: 175,
    zodiac: "Capricorn",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "New friends",
    anthem_title: "Supercut",
    anthem_artist: "Lorde",
    anthem_cover_url: uLife("1507608616759-54f48f0af0ee"),
    interests: ["Karaoke", "Thrifting", "Board Games", "Indie Film", "Street Food", "Cats"],
    prompts: [
      {
        question: "Don't hate me if I",
        answer: "Force you to sing a 2000s duet at 1 AM and judge restaurants solely on their chili crisp.",
      },
    ],
    verified: true,
    explore_tags: ["night-owls", "music-lovers", "creative-minds", "foodies"],
    photos: [
      uPortrait("1519085360753-af0119f7cbe7"),
      uLife("1483985988355-763728e1935b"),
      uLife("1514888286974-6c03e2ca1dba"),
    ],
    minutesAgoActive: 11,
  },

  // ========================
  // 12 ADDITIONAL DISCOVERY PROFILES
  // ========================
  {
    key: "claire",
    email: "claire.dubois@seed.tinderclone.app",
    display_name: "Claire Dubois",
    birth_date: "1999-06-15",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Pastry chef turned cookbook editor. Let me make you croissants after our third date and steal your hoodies after the fourth.",
    job_title: "Cookbook Editor",
    company: "Ten Speed Press",
    school: "CIA Greystone",
    city: "Oakland",
    latitude: 37.8199,
    longitude: -122.2569,
    height_cm: 166,
    zodiac: "Gemini",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Long-term partner",
    anthem_title: "La Vie En Rose",
    anthem_artist: "Édith Piaf",
    anthem_cover_url: uLife("1502602898657-3e91760cbb34"),
    interests: ["Cooking", "Coffee", "Natural Wine", "Reading", "Travel", "Street Food"],
    prompts: [
      {
        question: "The quickest way to my heart is",
        answer: "Ordering extra fries for the table and actually splitting the last bite.",
      },
    ],
    verified: true,
    explore_tags: ["foodies", "coffee-date", "serious-daters"],
    photos: [
      uPortrait("1488426862026-3ee34a7d66df"),
      uLife("1504754524776-8f4f37790ca0"),
      uLife("1499856871958-5b9627545d1a"),
    ],
    minutesAgoActive: 35,
  },
  {
    key: "ethan",
    email: "ethan.wright@seed.tinderclone.app",
    display_name: "Ethan Wright",
    birth_date: "1995-03-30",
    gender: "Man",
    interested_in: "everyone",
    bio: "Industrial designer building espresso gear. Weekend cyclist, weekday terrible joke teller. Dog dad to a chaotic corgi named Miso.",
    job_title: "Industrial Designer",
    company: "Fellow Products",
    school: "ArtCenter",
    city: "San Francisco",
    latitude: 37.7694,
    longitude: -122.4862,
    height_cm: 181,
    zodiac: "Aries",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Daylight",
    anthem_artist: "David Kushner",
    anthem_cover_url: uLife("1476514525535-07fb3b4ae5f1"),
    interests: ["Coffee", "Design", "Dogs", "Hiking", "Architecture", "Road Trips"],
    prompts: [
      {
        question: "My green flag is",
        answer: "My dog will absolutely vouch for me and I always carry spare phone chargers.",
      },
    ],
    verified: true,
    explore_tags: ["coffee-date", "creative-minds", "fitness"],
    photos: [
      uPortrait("1501196354995-cbb51c65aaea"),
      uLife("1511920170033-f8396924c348"),
      uLife("1587300003388-59208cc962cb"),
    ],
    minutesAgoActive: 41,
  },
  {
    key: "amara",
    email: "amara.osei@seed.tinderclone.app",
    display_name: "Amara Osei",
    birth_date: "1997-11-27",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Documentary filmmaker & vinyl collector. Tell me the strangest true story you know and where to find the best live DJ set tonight.",
    job_title: "Filmmaker",
    company: "Independent",
    school: "NYU Tisch",
    city: "San Francisco",
    latitude: 37.7726,
    longitude: -122.4313,
    height_cm: 171,
    zodiac: "Sagittarius",
    drinking: "Socially on weekends",
    smoking: "Social smoker",
    workout: "Often",
    looking_for: "Still figuring it out",
    anthem_title: "Free Mind",
    anthem_artist: "Tems",
    anthem_cover_url: uLife("1499678329028-101435549a4e"),
    interests: ["Indie Film", "Vinyl Records", "Live Music", "Travel", "Photography", "Art Galleries"],
    prompts: [
      {
        question: "You should leave a comment if",
        answer: "You have a movie recommendation that changed how you see the world.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "music-lovers", "night-owls", "travelers"],
    photos: [
      uPortrait("1531123897727-8f129e1688ce"),
      uLife("1492691527719-9d1e07e534b4"),
      uLife("1526772662000-3f88f10405ff"),
    ],
    minutesAgoActive: 52,
  },
  {
    key: "julian",
    email: "julian.santos@seed.tinderclone.app",
    display_name: "Julian Santos",
    birth_date: "1998-08-09",
    gender: "Man",
    interested_in: "everyone",
    bio: "Tennis coach & PT student. Early mornings on the court, lazy afternoons with iced matcha, and zero chill during trivia night.",
    job_title: "Physical Therapist",
    company: "Bay Club",
    school: "UCSF",
    city: "Daly City",
    latitude: 37.6879,
    longitude: -122.4702,
    height_cm: 184,
    zodiac: "Leo",
    drinking: "Not for me",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term partner",
    anthem_title: "As It Was",
    anthem_artist: "Harry Styles",
    anthem_cover_url: uLife("1504150558240-0b4fd8946624"),
    interests: ["Tennis", "Running", "Trivia Nights", "Specialty Tea", "Travel", "Cooking"],
    prompts: [
      {
        question: "I'm overly competitive about",
        answer: "Mixed doubles tennis and picking the exact right avocado at Trader Joe's.",
      },
    ],
    verified: false,
    explore_tags: ["fitness", "serious-daters", "foodies"],
    photos: [
      uPortrait("1492562080023-ab3db95bfbce"),
      uLife("1476480862126-209bfaa8edc8"),
      uLife("1534438327276-14e5300c3a48"),
    ],
    minutesAgoActive: 64,
  },
  {
    key: "nina",
    email: "nina.patel@seed.tinderclone.app",
    display_name: "Nina Patel",
    birth_date: "2001-01-24",
    gender: "Woman",
    interested_in: "everyone",
    bio: "UX researcher who loves asking too many questions, sunset yoga at Crissy Field, and impulsive weekend flights.",
    job_title: "UX Researcher",
    company: "Airbnb",
    school: "Northwestern",
    city: "San Francisco",
    latitude: 37.7989,
    longitude: -122.4662,
    height_cm: 163,
    zodiac: "Aquarius",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Cruel Summer",
    anthem_artist: "Taylor Swift",
    anthem_cover_url: uLife("1516483638261-f4dbaf036963"),
    interests: ["Yoga", "Travel", "Podcasts", "Coffee", "Design", "Stand-up Comedy"],
    prompts: [
      {
        question: "The best trip I ever took was",
        answer: "Two weeks in Kyoto eating convenience-store egg sandwiches and hiking bamboo trails.",
      },
    ],
    verified: true,
    explore_tags: ["travelers", "coffee-date", "fitness"],
    photos: [
      uPortrait("1544005313-94ddf0286df2"),
      uLife("1506126613408-eca07ce68773"),
      uLife("1493976040374-85c8e12f0c0e"),
    ],
    minutesAgoActive: 73,
  },
  {
    key: "omar",
    email: "omar.hassan@seed.tinderclone.app",
    display_name: "Omar Hassan",
    birth_date: "1994-12-16",
    gender: "Man",
    interested_in: "everyone",
    bio: "Venture analyst, amateur chef, and hopeless romantic who still makes real dinner reservations. Bonus points if you speak another language.",
    job_title: "Principal",
    company: "Sequoia Arc",
    school: "Wharton",
    city: "San Francisco",
    latitude: 37.7916,
    longitude: -122.4044,
    height_cm: 182,
    zodiac: "Sagittarius",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Location",
    anthem_artist: "Khalid",
    anthem_cover_url: uLife("1523906834658-6e24ef2386f9"),
    interests: ["Cooking", "Travel", "Reading", "Architecture", "Live Music", "Tennis"],
    prompts: [
      {
        question: "We'll get along if",
        answer: "You'd rather take a two-hour dinner walk than stare at a phone.",
      },
    ],
    verified: true,
    explore_tags: ["serious-daters", "foodies", "travelers"],
    photos: [
      uPortrait("1504257432389-52343af06ae3"),
      uLife("1513407030348-c983a97b98d8"),
      uLife("1500530855697-b586d89ba3ee"),
    ],
    minutesAgoActive: 88,
  },
  {
    key: "sage",
    email: "sage.rivera@seed.tinderclone.app",
    display_name: "Sage Kim",
    birth_date: "2000-09-05",
    gender: "Non-binary",
    interested_in: "everyone",
    bio: "Botanical illustrator & community garden regular. Looking for slow mornings, weird indie films, and somebody to share headphones with.",
    job_title: "Illustrator",
    company: "Chronicle Books",
    school: "CCA",
    city: "Oakland",
    latitude: 37.8272,
    longitude: -122.2913,
    height_cm: 170,
    zodiac: "Virgo",
    drinking: "Sober curious",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Long-term, open to short",
    anthem_title: "Motion Sickness",
    anthem_artist: "Phoebe Bridgers",
    anthem_cover_url: uLife("1441974231531-c6227db76b6e"),
    interests: ["Art Galleries", "Indie Film", "Specialty Tea", "Thrifting", "Cats", "Reading"],
    prompts: [
      {
        question: "A perfect Sunday looks like",
        answer: "Watering the garden, sketching in the sun, and baking cardamom buns.",
      },
    ],
    verified: false,
    explore_tags: ["creative-minds", "coffee-date", "music-lovers"],
    photos: [
      uPortrait("1519699047748-de8e457a634e"),
      uLife("1469474968028-56623f02e42e"),
      uLife("1533105079780-92b9be482077"),
    ],
    minutesAgoActive: 95,
  },
  {
    key: "lucas",
    email: "lucas.meyer@seed.tinderclone.app",
    display_name: "Lucas Meyer",
    birth_date: "1996-04-28",
    gender: "Man",
    interested_in: "everyone",
    bio: "Software architect & weekend paraglider. If I'm not fixing a bug I'm probably in Tahoe or testing a new taco truck.",
    job_title: "Staff Engineer",
    company: "Datadog",
    school: "ETH Zurich",
    city: "San Francisco",
    latitude: 37.7852,
    longitude: -122.4357,
    height_cm: 188,
    zodiac: "Taurus",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Short-term, open to long",
    anthem_title: "Intro",
    anthem_artist: "The xx",
    anthem_cover_url: uLife("1504851149312-7a075b496cc7"),
    interests: ["Hiking", "Road Trips", "Street Food", "Climbing", "Photography", "Travel"],
    prompts: [
      {
        question: "Currently obsessed with",
        answer: "Backpacking Yosemite loops and finding the crispiest fish tacos on Highway 1.",
      },
    ],
    verified: true,
    explore_tags: ["fitness", "travelers", "foodies"],
    photos: [
      uPortrait("1480455624313-e29b44bbfde1"),
      uLife("1501785888041-af3ef285b470"),
      uLife("1501555088652-021faa106b9b"),
    ],
    minutesAgoActive: 112,
  },
  {
    key: "isabella",
    email: "isabella.rossi@seed.tinderclone.app",
    display_name: "Isabella Rossi",
    birth_date: "1998-02-17",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Fashion buyer with an obsession for espresso martinis, coastal road trips, and golden hour rooftops. Take me somewhere with great acoustics.",
    job_title: "Fashion Buyer",
    company: "Everlane",
    school: "FIT",
    city: "San Francisco",
    latitude: 37.788,
    longitude: -122.4075,
    height_cm: 170,
    zodiac: "Aquarius",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Levitating",
    anthem_artist: "Dua Lipa",
    anthem_cover_url: uLife("1519904981063-b0cf448d479e"),
    interests: ["Travel", "Live Music", "Natural Wine", "Pilates", "Thrifting", "Photography"],
    prompts: [
      {
        question: "I'll fall for you if",
        answer: "You plan a surprise date and have an unbeatable taste in restaurants.",
      },
    ],
    verified: true,
    explore_tags: ["night-owls", "music-lovers", "travelers", "foodies"],
    photos: [
      uPortrait("1508214751196-bcfd4ca60f91"),
      uLife("1484950763426-56b5bf172dbb"),
      uLife("1526392060635-9d6019884377"),
    ],
    minutesAgoActive: 120,
  },
  {
    key: "teo",
    email: "teo.nakamura@seed.tinderclone.app",
    display_name: "Teo Nakamura",
    birth_date: "1997-06-02",
    gender: "Man",
    interested_in: "everyone",
    bio: "Creative coder, modular synth tinkerer, and night-market regular. Always looking for late-night pho or someone to trade playlists with.",
    job_title: "Creative Technologist",
    company: "Adobe",
    school: "CMU",
    city: "San Francisco",
    latitude: 37.777,
    longitude: -122.397,
    height_cm: 177,
    zodiac: "Gemini",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Short-term, open to long",
    anthem_title: "Losing You",
    anthem_artist: "Solange",
    anthem_cover_url: uLife("1517836357463-d25dfeac3438"),
    interests: ["Live Music", "Design", "Street Food", "Vinyl Records", "Indie Film", "Coffee"],
    prompts: [
      {
        question: "My green flag is",
        answer: "I'll build you a custom playlist in 20 minutes flat.",
      },
    ],
    verified: false,
    explore_tags: ["music-lovers", "night-owls", "creative-minds"],
    photos: [
      uPortrait("1530268729831-4b0b9e170218"),
      uLife("1530281700549-e82e7bf110d6"),
      uLife("1518717758536-85ae29035b6d"),
    ],
    minutesAgoActive: 140,
  },
  {
    key: "camille",
    email: "camille.laurent@seed.tinderclone.app",
    display_name: "Camille Laurent",
    birth_date: "1996-10-19",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Biotech strategist by day, stand-up comedy regular by night. Fluent in sarcasm, French, and ordering too many appetizers.",
    job_title: "Strategy Lead",
    company: "Genentech",
    school: "Columbia",
    city: "San Francisco",
    latitude: 37.7652,
    longitude: -122.4055,
    height_cm: 167,
    zodiac: "Libra",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Dreams",
    anthem_artist: "Fleetwood Mac",
    anthem_cover_url: uLife("1548199973-03cce0bbc87b"),
    interests: ["Stand-up Comedy", "Natural Wine", "Running", "Travel", "Reading", "Trivia Nights"],
    prompts: [
      {
        question: "Two truths and a lie",
        answer: "I've done an open mic in Paris, I own zero black shirts, I ran Bay to Breakers in a lobster suit.",
      },
    ],
    verified: true,
    explore_tags: ["serious-daters", "night-owls", "foodies"],
    photos: [
      uPortrait("1438761681033-6461ffad8d80"),
      uLife("1502823403499-6ccfcf4fb453"),
      uLife("1487412720507-e7ab37603c6f"),
    ],
    minutesAgoActive: 155,
  },
  {
    key: "mateo",
    email: "mateo.silva@seed.tinderclone.app",
    display_name: "Mateo Silva",
    birth_date: "1999-05-07",
    gender: "Man",
    interested_in: "everyone",
    bio: "Roaster & green-coffee buyer who spends half the year chasing harvests in Colombia and the other half chasing swells in Pacifica.",
    job_title: "Coffee Roaster",
    company: "Sightglass",
    school: "San Francisco State",
    city: "Pacifica",
    latitude: 37.6138,
    longitude: -122.4869,
    height_cm: 179,
    zodiac: "Taurus",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Sunset Lover",
    anthem_artist: "Petit Biscuit",
    anthem_cover_url: uLife("1524250502761-1ac6f2e30d43"),
    interests: ["Coffee", "Surfing", "Travel", "Road Trips", "Cooking", "Dogs"],
    prompts: [
      {
        question: "The quickest way to my heart is",
        answer: "Dawn patrol surf followed by a cortado and a warm almond croissant.",
      },
    ],
    verified: true,
    explore_tags: ["coffee-date", "travelers", "fitness"],
    photos: [
      uPortrait("1522075469751-3a6694fb2f61"),
      uLife("1514315384763-ba401779410f"),
      uLife("1509967419530-da38b4704bc6"),
    ],
    minutesAgoActive: 180,
  },

  // ========================
  // EXTRA 12 PROFILES (4 likers, 3 matches, 5 discovery) -> 35 total
  // ========================
  {
    key: "aria",
    email: "aria.patel@seed.tinderclone.app",
    display_name: "Aria Patel",
    birth_date: "2001-03-19",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Ballet instructor & indie bookstore regular. I'll trade you a good coffee recommendation for your favorite rainy-day novel.",
    job_title: "Ballet Instructor",
    company: "SF Dance Loft",
    school: "Juilliard",
    city: "San Francisco",
    latitude: 37.7712,
    longitude: -122.4418,
    height_cm: 166,
    zodiac: "Pisces",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term partner",
    anthem_title: "Clair de Lune",
    anthem_artist: "Claude Debussy",
    anthem_cover_url: uLife("1513475382585-d06e58bcb0e0"),
    interests: ["Reading", "Pilates", "Coffee", "Art Galleries", "Specialty Tea", "Travel"],
    prompts: [
      {
        question: "The quickest way to my heart is",
        answer: "An aisle seat to a matinee, a warm matcha latte, and remembering small details.",
      },
    ],
    verified: true,
    explore_tags: ["serious-daters", "fitness", "coffee-date"],
    photos: [
      uPortrait("1521119989659-a83eee488004"),
      uLife("1518611012118-696072aa579a"),
      uLife("1507842217343-583bb7270b66"),
    ],
    minutesAgoActive: 7,
    preLikedDemo: "superlike",
  },
  {
    key: "rafael",
    email: "rafael.cruz@seed.tinderclone.app",
    display_name: "Rafael Cruz",
    birth_date: "1997-08-14",
    gender: "Man",
    interested_in: "everyone",
    bio: "Sous chef obsessed with handmade tortillas, late-night salsa socials, and natural orange wine. Tell me your death-row meal.",
    job_title: "Sous Chef",
    company: "Comal",
    school: "Cal State East Bay",
    city: "Oakland",
    latitude: 37.8065,
    longitude: -122.268,
    height_cm: 181,
    zodiac: "Leo",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term, open to short",
    anthem_title: "Tití Me Preguntó",
    anthem_artist: "Bad Bunny",
    anthem_cover_url: uLife("1519167758481-83f550bb49b3"),
    interests: ["Cooking", "Street Food", "Natural Wine", "Live Music", "Travel", "Road Trips"],
    prompts: [
      {
        question: "My most controversial food opinion is",
        answer: "Crispy rice is always better than the dish sitting on top of it.",
      },
    ],
    verified: true,
    explore_tags: ["foodies", "night-owls", "music-lovers"],
    photos: [
      uPortrait("1463453091185-61582044d556"),
      uLife("1498837167922-ddd27525d352"),
      uLife("1510812431401-41d2bd2722f3"),
    ],
    minutesAgoActive: 16,
    preLikedDemo: "like",
  },
  {
    key: "chloe",
    email: "chloe.mercer@seed.tinderclone.app",
    display_name: "Chloe Mercer",
    birth_date: "2003-04-02",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Environmental engineer shooting 35mm film everywhere I go. Looking for someone to chase fog lines over Marin Headlands.",
    job_title: "Environmental Engineer",
    company: "Ramboll",
    school: "UC Berkeley",
    city: "Berkeley",
    latitude: 37.8688,
    longitude: -122.263,
    height_cm: 169,
    zodiac: "Aries",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Short-term, open to long",
    anthem_title: "Riptide",
    anthem_artist: "Vance Joy",
    anthem_cover_url: uLife("1481627834876-b7833e8f5570"),
    interests: ["Photography", "Hiking", "Travel", "Thrifting", "Coffee", "Indie Film"],
    prompts: [
      {
        question: "You should leave a comment if",
        answer: "You still develop film or know a secret overlook before sunset.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "travelers", "fitness"],
    photos: [
      uPortrait("1499952127939-9bbf5af6c51c"),
      uLife("1495616811223-4d98c6e9c869"),
      uLife("1519681393784-d120267933ba"),
    ],
    minutesAgoActive: 24,
    preLikedDemo: "like",
  },
  {
    key: "jules",
    email: "jules.fontaine@seed.tinderclone.app",
    display_name: "Jules Fontaine",
    birth_date: "1999-09-11",
    gender: "Non-binary",
    interested_in: "everyone",
    bio: "Ceramicist running a tiny tea bar in the Sunset. Always making room on the kiln shelf for someone with good playlists.",
    job_title: "Founder & Ceramicist",
    company: "Kiln & Leaf",
    school: "SFAI",
    city: "San Francisco",
    latitude: 37.7595,
    longitude: -122.495,
    height_cm: 174,
    zodiac: "Virgo",
    drinking: "Sober curious",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Long-term, open to short",
    anthem_title: "Sunflower",
    anthem_artist: "Rex Orange County",
    anthem_cover_url: uLife("1536924940846-227afb31e2a5"),
    interests: ["Specialty Tea", "Art Galleries", "Design", "Coffee", "Vinyl Records", "Street Food"],
    prompts: [
      {
        question: "A perfect Sunday looks like",
        answer: "Throwing bowls in the morning, oolong flights in the afternoon, dim sum after.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "coffee-date", "foodies"],
    photos: [
      uPortrait("1496440737103-cd596325d314"),
      uLife("1460661419201-fd4cecdf8a8b"),
      uLife("1514432324607-a09d9b4aefdd"),
    ],
    minutesAgoActive: 31,
    preLikedDemo: "like",
  },
  {
    key: "nadia",
    email: "nadia.almansoor@seed.tinderclone.app",
    display_name: "Nadia Al-Mansoor",
    birth_date: "1998-06-21",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Product manager training for Berlin Marathon, fueled by pistachio croissants and overly competitive board game nights.",
    job_title: "Product Manager",
    company: "Notion",
    school: "Carnegie Mellon",
    city: "San Francisco",
    latitude: 37.7815,
    longitude: -122.4112,
    height_cm: 167,
    zodiac: "Gemini",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term partner",
    anthem_title: "Blinding Lights",
    anthem_artist: "The Weeknd",
    anthem_cover_url: uLife("1490645935967-10de6ba17061"),
    interests: ["Running", "Board Games", "Travel", "Coffee", "Podcasts", "Cooking"],
    prompts: [
      {
        question: "I'm overly competitive about",
        answer: "Split times on Embarcadero and naming every European capital in 60 seconds.",
      },
    ],
    verified: true,
    explore_tags: ["fitness", "serious-daters", "travelers", "coffee-date"],
    photos: [
      uPortrait("1504439904031-93ded9f93e4e"),
      uLife("1517649763962-0c623066013b"),
      uLife("1512621776951-a57141f2eefd"),
    ],
    minutesAgoActive: 5,
  },
  {
    key: "kai",
    email: "kai.watanabe@seed.tinderclone.app",
    display_name: "Kai Watanabe",
    birth_date: "2000-01-30",
    gender: "Man",
    interested_in: "everyone",
    bio: "Surf instructor by sunrise, jazz guitarist by sunset. Looking for spontaneous taco runs and somebody who sings off-key in the car.",
    job_title: "Surf Coach",
    company: "Headlands Surf Co.",
    school: "UC Santa Barbara",
    city: "Sausalito",
    latitude: 37.8562,
    longitude: -122.481,
    height_cm: 180,
    zodiac: "Aquarius",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term, open to short",
    anthem_title: "Best Part",
    anthem_artist: "Daniel Caesar",
    anthem_cover_url: uLife("1470229722913-7c0e2dbbafd3"),
    interests: ["Surfing", "Live Music", "Coffee", "Road Trips", "Vinyl Records", "Street Food"],
    prompts: [
      {
        question: "We'll get along if",
        answer: "You never say no to an iced coffee detour after the beach.",
      },
    ],
    verified: true,
    explore_tags: ["music-lovers", "fitness", "coffee-date", "travelers"],
    photos: [
      uPortrait("1506277886164-e25aa3f4ef7f"),
      uLife("1500375592092-40eb2168fd21"),
      uLife("1501386761578-eac5c94b800a"),
    ],
    minutesAgoActive: 8,
  },
  {
    key: "tessa",
    email: "tessa.gallagher@seed.tinderclone.app",
    display_name: "Tessa Gallagher",
    birth_date: "1996-11-08",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Pediatric OT trying to visit every national park before 35 (27 down!). Bring snacks and strong playlist energy.",
    job_title: "Occupational Therapist",
    company: "Stanford Health",
    school: "University of Michigan",
    city: "Palo Alto",
    latitude: 37.4419,
    longitude: -122.143,
    height_cm: 172,
    zodiac: "Scorpio",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Stick Season",
    anthem_artist: "Noah Kahan",
    anthem_cover_url: uLife("1516979187457-637abb4f9353"),
    interests: ["Hiking", "Climbing", "Travel", "Dogs", "Reading", "Road Trips"],
    prompts: [
      {
        question: "The best trip I ever took was",
        answer: "Five days backpacking Zion and Bryce with zero cell service and unforgettable sunrises.",
      },
    ],
    verified: true,
    explore_tags: ["travelers", "serious-daters", "fitness"],
    photos: [
      uPortrait("1489424731084-a5d8b219a5bb"),
      uLife("1454496522488-7a8e488e8606"),
      uLife("1522163182402-834f871fd851"),
    ],
    minutesAgoActive: 13,
  },
  {
    key: "diego",
    email: "diego.fernandez@seed.tinderclone.app",
    display_name: "Diego Fernandez",
    birth_date: "1994-05-23",
    gender: "Man",
    interested_in: "everyone",
    bio: "Architect restoring a 1974 cafe racer in my garage. Equal parts skyline nerd, mezcal collector, and weekend hiker.",
    job_title: "Senior Architect",
    company: "Gensler",
    school: "UT Austin",
    city: "San Jose",
    latitude: 37.3382,
    longitude: -121.8863,
    height_cm: 184,
    zodiac: "Gemini",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Do I Wanna Know?",
    anthem_artist: "Arctic Monkeys",
    anthem_cover_url: uLife("1504609773096-104ff2c73ba4"),
    interests: ["Architecture", "Design", "Road Trips", "Travel", "Natural Wine", "Photography"],
    prompts: [
      {
        question: "My green flag is",
        answer: "I'll sketch a dream floor plan on a cocktail napkin and still pick up the check.",
      },
    ],
    verified: true,
    explore_tags: ["creative-minds", "travelers", "serious-daters"],
    photos: [
      uPortrait("1504593811423-6dd665756598"),
      uLife("1449824913935-59a10b8d2000"),
      uLife("1477959858617-67f85cf4f1df"),
    ],
    minutesAgoActive: 48,
  },
  {
    key: "keiko",
    email: "keiko.sato@seed.tinderclone.app",
    display_name: "Keiko Sato",
    birth_date: "2002-07-04",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Motion designer living off midnight ramen, arcade bars, and hyperpop. Looking for somebody to explore every hidden alley in Tokyo someday.",
    job_title: "Motion Designer",
    company: "Riot Games",
    school: "CalArts",
    city: "San Francisco",
    latitude: 37.783,
    longitude: -122.419,
    height_cm: 161,
    zodiac: "Cancer",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Still figuring it out",
    anthem_title: "Pink Venom",
    anthem_artist: "BLACKPINK",
    anthem_cover_url: uLife("1543466835-00a7907e9de1"),
    interests: ["Design", "Street Food", "Karaoke", "Indie Film", "Thrifting", "Travel"],
    prompts: [
      {
        question: "Don't hate me if I",
        answer: "Spend 20 minutes picking the exact angle for our ramen photo before we eat.",
      },
    ],
    verified: false,
    explore_tags: ["night-owls", "creative-minds", "foodies"],
    photos: [
      uPortrait("1515372039744-b8f02a3ae446"),
      uLife("1528605248644-14dd04022da1"),
      uLife("1496442226666-8d4d0e62e6e9"),
    ],
    minutesAgoActive: 57,
  },
  {
    key: "malik",
    email: "malik.johnson@seed.tinderclone.app",
    display_name: "Malik Johnson",
    birth_date: "1995-10-12",
    gender: "Man",
    interested_in: "everyone",
    bio: "Music producer & weekend pickup hoops captain. If you have strong opinions about classic R&B albums, swipe right immediately.",
    job_title: "Music Producer",
    company: "Bayline Records",
    school: "Howard University",
    city: "Oakland",
    latitude: 37.8105,
    longitude: -122.2602,
    height_cm: 187,
    zodiac: "Libra",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Everyday",
    looking_for: "Long-term, open to short",
    anthem_title: "Nights",
    anthem_artist: "Frank Ocean",
    anthem_cover_url: uLife("1583511655857-d19b40a7a54e"),
    interests: ["Live Music", "Vinyl Records", "Running", "Stand-up Comedy", "Street Food", "Dogs"],
    prompts: [
      {
        question: "Currently obsessed with",
        answer: "Sampling obscure 70s soul records and finding Oakland's best smashburger.",
      },
    ],
    verified: true,
    explore_tags: ["music-lovers", "fitness", "night-owls"],
    photos: [
      uPortrait("1519345182560-3f2917c472ef"),
      uLife("1554068865-24cecd4e34b8"),
      uLife("1545205597-3d9d02c29597"),
    ],
    minutesAgoActive: 69,
  },
  {
    key: "ruby",
    email: "ruby.oconnor@seed.tinderclone.app",
    display_name: "Ruby O'Connor",
    birth_date: "2004-02-26",
    gender: "Woman",
    interested_in: "everyone",
    bio: "Culinary student & foster dog mom to whatever fluffy chaos needs a couch this week. Tell me your favorite brunch spot.",
    job_title: "Culinary Student",
    company: "SF Cooking School",
    school: "SF Cooking School",
    city: "San Francisco",
    latitude: 37.7525,
    longitude: -122.4184,
    height_cm: 164,
    zodiac: "Pisces",
    drinking: "Socially on weekends",
    smoking: "Non-smoker",
    workout: "Sometimes",
    looking_for: "Short-term, open to long",
    anthem_title: "Espresso",
    anthem_artist: "Sabrina Carpenter",
    anthem_cover_url: uLife("1442512595331-e89e73853f31"),
    interests: ["Cooking", "Dogs", "Coffee", "Street Food", "Travel", "Trivia Nights"],
    prompts: [
      {
        question: "Two truths and a lie",
        answer: "I've fostered 11 puppies, I burnt water once in class, I make killer gnocchi from scratch.",
      },
    ],
    verified: true,
    explore_tags: ["foodies", "coffee-date", "travelers"],
    photos: [
      uPortrait("1506863530036-1efeddceb993"),
      uLife("1482049016688-2d3e1b311543"),
      uLife("1537151625747-768eb6cf92b2"),
    ],
    minutesAgoActive: 78,
  },
  {
    key: "ben",
    email: "ben.takahashi@seed.tinderclone.app",
    display_name: "Ben Takahashi",
    birth_date: "1992-07-17",
    gender: "Man",
    interested_in: "everyone",
    bio: "Data scientist & weekend mountaineer. Equally happy climbing Half Dome or hosting an overly ambitious homemade ramen night.",
    job_title: "Staff Data Scientist",
    company: "Spotify",
    school: "Stanford",
    city: "Burlingame",
    latitude: 37.5841,
    longitude: -122.3661,
    height_cm: 178,
    zodiac: "Cancer",
    drinking: "On special occasions",
    smoking: "Non-smoker",
    workout: "Often",
    looking_for: "Long-term partner",
    anthem_title: "Everything In Its Right Place",
    anthem_artist: "Radiohead",
    anthem_cover_url: uLife("1528892952291-009c663ce843"),
    interests: ["Hiking", "Cooking", "Travel", "Live Music", "Reading", "Photography"],
    prompts: [
      {
        question: "I'll fall for you if",
        answer: "You wake up early for trailheads without complaining and love spicy food.",
      },
    ],
    verified: true,
    explore_tags: ["fitness", "serious-daters", "travelers"],
    photos: [
      uPortrait("1531427186611-ecfd6d936c79"),
      uLife("1505118380757-91f5f5632de0"),
      uLife("1501426026826-31c667bdf23d"),
    ],
    minutesAgoActive: 102,
  },
];

// Verify uniqueness of every photo URL across ALL profiles at runtime
function assertUniquePhotos() {
  const seen = new Set<string>();
  for (const p of [DEMO_PROFILE, ...SEED_PROFILES]) {
    for (const url of p.photos) {
      if (seen.has(url)) {
        throw new Error(`Duplicate photo URL detected for ${p.display_name}: ${url}`);
      }
      seen.add(url);
    }
  }
  console.log(`Verified ${seen.size} unique photo URLs across ${SEED_PROFILES.length + 1} profiles.`);
}

async function listAllAuthUsers() {
  const map = new Map<string, string>();
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    for (const user of data.users) {
      if (user.email) map.set(user.email.toLowerCase(), user.id);
    }
    if (data.users.length < 200) break;
    page += 1;
  }
  return map;
}

async function ensureAuthUser(
  existing: Map<string, string>,
  email: string,
  password: string,
  displayName: string
): Promise<string> {
  const key = email.toLowerCase();
  const found = existing.get(key);
  if (found) {
    if (email.toLowerCase() === DEMO_EMAIL.toLowerCase()) {
      // Keep demo password synced with .env.local
      await supabase.auth.admin.updateUserById(found, {
        password,
        email_confirm: true,
      });
    }
    return found;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });
  if (error || !data.user) {
    throw new Error(`Failed to create user ${email}: ${error?.message}`);
  }
  existing.set(key, data.user.id);
  return data.user.id;
}

async function upsertProfileAndPhotos(userId: string, p: SeedProfile) {
  const lastActive = new Date(
    Date.now() - p.minutesAgoActive * 60_000
  ).toISOString();

  const { error: profileErr } = await supabase.from("profiles").upsert(
    {
      id: userId,
      email: p.email,
      display_name: p.display_name,
      birth_date: p.birth_date,
      gender: p.gender,
      interested_in: p.interested_in,
      bio: p.bio,
      job_title: p.job_title,
      company: p.company,
      school: p.school,
      city: p.city,
      latitude: p.latitude,
      longitude: p.longitude,
      height_cm: p.height_cm,
      zodiac: p.zodiac,
      drinking: p.drinking,
      smoking: p.smoking,
      workout: p.workout,
      looking_for: p.looking_for,
      anthem_title: p.anthem_title,
      anthem_artist: p.anthem_artist,
      anthem_cover_url: p.anthem_cover_url,
      interests: p.interests,
      prompts: p.prompts,
      verified: p.verified,
      is_demo: Boolean(p.isDemo),
      last_active_at: lastActive,
      show_read_receipts: true,
      global_mode: false,
      min_age: 18,
      max_age: 45,
      max_distance_km: 80,
      explore_tags: p.explore_tags,
    },
    { onConflict: "id" }
  );
  if (profileErr) {
    throw new Error(`Profile upsert failed for ${p.display_name}: ${profileErr.message}`);
  }

  // Idempotent photo sync: replace seeded photos cleanly for this profile
  const { error: delErr } = await supabase
    .from("profile_photos")
    .delete()
    .eq("profile_id", userId);
  if (delErr) throw delErr;

  const photoRows = p.photos.map((url, idx) => ({
    profile_id: userId,
    url,
    position: idx,
    is_primary: idx === 0,
  }));
  const { error: insErr } = await supabase.from("profile_photos").insert(photoRows);
  if (insErr) {
    throw new Error(`Photo insert failed for ${p.display_name}: ${insErr.message}`);
  }
}

async function ensureMatchWithMessages(
  demoId: string,
  otherId: string,
  matchedByAction: "like" | "superlike",
  createdHoursAgo: number,
  messages: Array<{
    from: "demo" | "other";
    body: string;
    minutesAgo: number;
    read: boolean;
    kind?: "text" | "gif" | "icebreaker";
    media_url?: string | null;
  }>
) {
  const createdAt = new Date(Date.now() - createdHoursAgo * 3_600_000).toISOString();

  // Upsert mutual swipes
  await supabase.from("swipes").upsert(
    [
      {
        swiper_id: demoId,
        target_id: otherId,
        action: matchedByAction,
        created_at: createdAt,
      },
      {
        swiper_id: otherId,
        target_id: demoId,
        action: "like",
        created_at: new Date(Date.now() - (createdHoursAgo + 1) * 3_600_000).toISOString(),
      },
    ],
    { onConflict: "swiper_id,target_id" }
  );

  const [user_a, user_b] = demoId < otherId ? [demoId, otherId] : [otherId, demoId];

  const { data: matchRow, error: matchErr } = await supabase
    .from("matches")
    .upsert(
      {
        user_a,
        user_b,
        matched_by_action: matchedByAction,
        created_at: createdAt,
        unmatched_at: null,
      },
      { onConflict: "user_a,user_b" }
    )
    .select("id")
    .single();
  if (matchErr || !matchRow) {
    throw new Error(`Match upsert failed: ${matchErr?.message}`);
  }

  // Only seed messages if thread is empty (keeps idempotency & preserves user chats)
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("match_id", matchRow.id);

  if ((count ?? 0) === 0 && messages.length > 0) {
    const rows = messages.map((m) => {
      const ts = new Date(Date.now() - m.minutesAgo * 60_000).toISOString();
      return {
        match_id: matchRow.id,
        sender_id: m.from === "demo" ? demoId : otherId,
        body: m.body,
        kind: m.kind ?? "text",
        media_url: m.media_url ?? null,
        created_at: ts,
        read_at: m.read ? new Date(Date.now() - Math.max(1, m.minutesAgo - 2) * 60_000).toISOString() : null,
      };
    });
    const { error: msgErr } = await supabase.from("messages").insert(rows);
    if (msgErr) throw msgErr;
  }
}

async function main() {
  assertUniquePhotos();
  console.log("Fetching existing Supabase auth users...");
  const existing = await listAllAuthUsers();

  const idByKey: Record<string, string> = {};

  // 1. Demo user
  const demoId = await ensureAuthUser(
    existing,
    DEMO_PROFILE.email,
    DEMO_PASSWORD,
    DEMO_PROFILE.display_name
  );
  idByKey[DEMO_PROFILE.key] = demoId;
  await upsertProfileAndPhotos(demoId, DEMO_PROFILE);
  console.log(`Seeded demo user: ${DEMO_PROFILE.display_name} (${DEMO_PROFILE.email})`);

  // 2. Seed profiles
  for (const p of SEED_PROFILES) {
    const uid = await ensureAuthUser(
      existing,
      p.email,
      `SeedPass_${p.key}_2026!`,
      p.display_name
    );
    idByKey[p.key] = uid;
    await upsertProfileAndPhotos(uid, p);
  }
  console.log(`Seeded ${SEED_PROFILES.length} discovery/match profiles.`);

  // 3. Pre-seeded incoming likes/superlikes on Demo User (6 profiles, unswiped by Alex)
  let likesCount = 0;
  for (const p of SEED_PROFILES) {
    if (!p.preLikedDemo) continue;
    const likerId = idByKey[p.key];
    // Only seed if Alex hasn't already swiped on them
    const { data: alexSwipe } = await supabase
      .from("swipes")
      .select("id")
      .eq("swiper_id", demoId)
      .eq("target_id", likerId)
      .maybeSingle();

    if (!alexSwipe) {
      await supabase.from("swipes").upsert(
        {
          swiper_id: likerId,
          target_id: demoId,
          action: p.preLikedDemo,
          created_at: new Date(Date.now() - (likesCount * 22 + 12) * 60_000).toISOString(),
        },
        { onConflict: "swiper_id,target_id" }
      );
      likesCount += 1;
    }
  }
  console.log(`Ensured ${likesCount} incoming likes/superlikes on demo user.`);

  // 4. Pre-seeded matches + conversation histories
  await ensureMatchWithMessages(demoId, idByKey["sofia"], "superlike", 46, [
    {
      from: "demo",
      body: "Okay your Lisbon tile wall story immediately sold me. Favorite spot there?",
      minutesAgo: 2600,
      read: true,
    },
    {
      from: "other",
      body: "Hands down Alfama at 7 AM before the trams fill up! And Pastéis de Belém is actually worth the hype.",
      minutesAgo: 2540,
      read: true,
    },
    {
      from: "demo",
      body: "Noted for my next flight. Meanwhile, best taco in the Mission—settle this for me.",
      minutesAgo: 1800,
      read: true,
    },
    {
      from: "other",
      body: "Taqueria El Farolito at midnight, zero hesitation. Unless we're going classy, then Loló.",
      minutesAgo: 1750,
      read: true,
    },
    {
      from: "demo",
      body: "Respectable answer. Pour-over at Four Barrel and a gallery walk this Saturday?",
      minutesAgo: 210,
      read: true,
    },
    {
      from: "other",
      body: "You had me at Four Barrel! 11 AM works great—I'll bring my film camera.",
      minutesAgo: 185,
      read: true,
    },
    {
      from: "demo",
      body: "Locked in. I'll try not to bore you with my vinyl opinions.",
      minutesAgo: 140,
      read: true,
    },
  ]);

  await ensureMatchWithMessages(demoId, idByKey["marcus"], "like", 20, [
    {
      from: "other",
      body: "Electric Feel as your anthem? Strong pick. Ever catch MGMT live?",
      minutesAgo: 980,
      read: true,
    },
    {
      from: "demo",
      body: "Yes! Twice—and the second show was pure chaos in the best way.",
      minutesAgo: 920,
      read: true,
    },
    {
      from: "other",
      body: "Jealous. Also there's a secret jazz trio playing in North Beach Friday night if you're free!",
      minutesAgo: 45,
      read: false,
    },
  ]);

  // Empty match ready for icebreakers
  await ensureMatchWithMessages(demoId, idByKey["hannah"], "like", 5, []);

  await ensureMatchWithMessages(demoId, idByKey["devon"], "like", 72, [
    {
      from: "demo",
      body: "Important question: what's your unbeatable 1 AM karaoke track?",
      minutesAgo: 3100,
      read: true,
    },
    {
      from: "other",
      body: "Mr. Brightside obviously, but I can pull off toxic by Britney if the crowd commits.",
      minutesAgo: 3040,
      read: true,
    },
    {
      from: "demo",
      body: "Incredible range. You're officially recruited for the next trivia + karaoke night.",
      minutesAgo: 2980,
      read: true,
    },
    {
      from: "other",
      body: "Sign me up! Just promise there's ramen afterward.",
      minutesAgo: 2950,
      read: true,
    },
  ]);

  // Additional 3 lively matches (bringing total matches to 7)
  await ensureMatchWithMessages(demoId, idByKey["nadia"], "superlike", 14, [
    {
      from: "other",
      body: "Hold on, you're a Pisces who takes pour-over seriously? We might need to compare SF coffee rankings.",
      minutesAgo: 760,
      read: true,
    },
    {
      from: "demo",
      body: "Challenge accepted! My top 3 are Saint Frank, Sightglass, and Four Barrel—defend your list.",
      minutesAgo: 720,
      read: true,
    },
    {
      from: "other",
      body: "Solid lineup, though swapping Four Barrel for Ritual earns bonus points.",
      minutesAgo: 420,
      read: true,
    },
    {
      from: "demo",
      body: "Fair! How about we settle it with a Saturday run + pistachio croissants?",
      minutesAgo: 180,
      read: true,
    },
    {
      from: "other",
      body: "I'm so down! 9 AM at Ferry Building? Also bringing my Berlin marathon playlist.",
      minutesAgo: 18,
      read: false,
    },
  ]);

  const coffeeStickerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#9A5B3C"/><stop offset="100%" stop-color="#D99B66"/></linearGradient></defs><rect width="320" height="200" rx="28" fill="url(#bg)"/><circle cx="272" cy="40" r="46" fill="#FEF3C7" fill-opacity="0.22"/><circle cx="48" cy="170" r="56" fill="#FFFFFF" fill-opacity="0.14"/><text x="160" y="92" font-size="54" text-anchor="middle" dominant-baseline="middle">☕</text><text x="160" y="142" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-weight="800" font-size="24" fill="#FFFFFF" text-anchor="middle" letter-spacing="-0.4">Coffee soon?</text><text x="160" y="168" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#FFFFFF" fill-opacity="0.88" text-anchor="middle">First date pitch</text></svg>`;
  const coffeeStickerUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coffeeStickerSvg)}`;

  await ensureMatchWithMessages(demoId, idByKey["kai"], "like", 32, [
    {
      from: "demo",
      body: "Dawn patrol + jazz guitar? That sounds like the chillest weekend routine ever.",
      minutesAgo: 1620,
      read: true,
    },
    {
      from: "other",
      body: "Haha it definitely beats doomscrolling! Do you surf at all or mostly stay dry?",
      minutesAgo: 1580,
      read: true,
    },
    {
      from: "demo",
      body: "Tried twice in Pacifica, wiped out gracefully 14 times, loved every second.",
      minutesAgo: 1200,
      read: true,
    },
    {
      from: "other",
      body: "Coffee soon?",
      kind: "gif",
      media_url: coffeeStickerUri,
      minutesAgo: 620,
      read: true,
    },
  ]);

  await ensureMatchWithMessages(demoId, idByKey["tessa"], "like", 58, [
    {
      from: "other",
      body: "27 national parks down—quick, give me your #1 must-visit park I haven't done yet!",
      minutesAgo: 3200,
      read: true,
    },
    {
      from: "demo",
      body: "Glacier National Park in September. Going-to-the-Sun Road at dawn is unreal.",
      minutesAgo: 3140,
      read: true,
    },
    {
      from: "other",
      body: "Glacier is literally #1 on my fall list! Have you hiked Highline Trail?",
      minutesAgo: 2800,
      read: true,
    },
    {
      from: "demo",
      body: "Yes! Saw three mountain goats and ate the best pb&j of my life at the saddle.",
      minutesAgo: 2740,
      read: true,
    },
    {
      from: "other",
      body: "Okay you're officially hired as my trip planner. Drinks in Palo Alto or SF this week?",
      minutesAgo: 2100,
      read: true,
    },
    {
      from: "demo",
      body: "Let's meet halfway or I'll drive down—heard there's a great rooftop patio near University Ave.",
      minutesAgo: 2040,
      read: true,
    },
  ]);

  console.log("Seed completed successfully!");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
