import type {
  ExploreCategory,
  GifSticker,
  ShortcutHint,
} from "@/types";

export const DEMO_USER_EMAIL = "demo@tinderclone.app";

export const EXPLORE_CATEGORIES: ExploreCategory[] = [
  {
    id: "serious-daters",
    title: "Long-Term Partner",
    subtitle: "Looking for something real",
    tag: "serious-daters",
    gradient: "from-[#FD297B] via-[#FF5864] to-[#FF7854]",
    iconName: "HeartHandshake",
  },
  {
    id: "coffee-date",
    title: "Coffee Date",
    subtitle: "Easy first hang, good pour-over",
    tag: "coffee-date",
    gradient: "from-[#8E5438] via-[#B86E4B] to-[#E2A572]",
    iconName: "Coffee",
  },
  {
    id: "night-owls",
    title: "Night Owls",
    subtitle: "Late talks & city lights",
    tag: "night-owls",
    gradient: "from-[#1F1C3A] via-[#4C2A85] to-[#B02E9C]",
    iconName: "MoonStar",
  },
  {
    id: "travelers",
    title: "Passport & Trips",
    subtitle: "Always plotting the next flight",
    tag: "travelers",
    gradient: "from-[#0F6C8D] via-[#1C9FD1] to-[#4ADEDE]",
    iconName: "Plane",
  },
  {
    id: "music-lovers",
    title: "Music Mode",
    subtitle: "Share playlists & concert tickets",
    tag: "music-lovers",
    gradient: "from-[#5E2BFF] via-[#9D4EDD] to-[#FF4D8D]",
    iconName: "Music",
  },
  {
    id: "foodies",
    title: "Foodie Finds",
    subtitle: "Hidden gems & late-night ramen",
    tag: "foodies",
    gradient: "from-[#E04F16] via-[#F97316] to-[#FBBF24]",
    iconName: "UtensilsCrossed",
  },
  {
    id: "fitness",
    title: "Active & Outdoors",
    subtitle: "Run clubs, hikes & early mornings",
    tag: "fitness",
    gradient: "from-[#047857] via-[#10B981] to-[#34D399]",
    iconName: "Dumbbell",
  },
  {
    id: "creative-minds",
    title: "Creatives",
    subtitle: "Design, film, art & side projects",
    tag: "creative-minds",
    gradient: "from-[#7C2D12] via-[#DB2777] to-[#FB7185]",
    iconName: "Palette",
  },
];

export const INTEREST_OPTIONS: string[] = [
  "Coffee",
  "Specialty Tea",
  "Travel",
  "Photography",
  "Live Music",
  "Vinyl Records",
  "Indie Film",
  "Running",
  "Hiking",
  "Pilates",
  "Climbing",
  "Yoga",
  "Cooking",
  "Street Food",
  "Natural Wine",
  "Art Galleries",
  "Design",
  "Reading",
  "Podcasts",
  "Board Games",
  "Trivia Nights",
  "Dogs",
  "Cats",
  "Thrifting",
  "Stand-up Comedy",
  "Road Trips",
  "Surfing",
  "Tennis",
  "Karaoke",
  "Architecture",
];

export const PROMPT_OPTIONS: string[] = [
  "The quickest way to my heart is",
  "Two truths and a lie",
  "A perfect Sunday looks like",
  "I'm overly competitive about",
  "My most controversial food opinion is",
  "Don't hate me if I",
  "You should leave a comment if",
  "The best trip I ever took was",
  "My green flag is",
  "I'll fall for you if",
  "Currently obsessed with",
  "We'll get along if",
];

export const LIFESTYLE_OPTIONS = {
  zodiac: [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
  ],
  drinking: [
    "Not for me",
    "Sober curious",
    "On special occasions",
    "Socially on weekends",
    "Most nights",
  ],
  smoking: [
    "Non-smoker",
    "Social smoker",
    "Smoker when drinking",
    "Trying to quit",
    "Smoker",
  ],
  workout: ["Everyday", "Often", "Sometimes", "Never"],
  looking_for: [
    "Long-term partner",
    "Long-term, open to short",
    "Short-term, open to long",
    "Short-term fun",
    "New friends",
    "Still figuring it out",
  ],
  gender: ["Woman", "Man", "Non-binary"],
  interested_in: [
    { value: "everyone", label: "Everyone" },
    { value: "women", label: "Women" },
    { value: "men", label: "Men" },
    { value: "non-binary", label: "Non-binary" },
  ],
} as const;

export const ICEBREAKER_CHIPS: string[] = [
  "Hot take: iced coffee counts as a personality trait. Agree or disagree?",
  "We matched! Are we grabbing tacos or pretending we like fancy cocktails?",
  "Important first question: what's your go-to karaoke song?",
  "Give me your best two truths and a lie—I'll guess immediately.",
  "If we had a free Sunday in the city, what's the first stop?",
  "Settle a debate: window seat or aisle seat?",
];

function createStickerSvg(
  title: string,
  subtitle: string,
  emoji: string,
  from: string,
  to: string,
  accent: string
): string {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const safeSub = subtitle.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" rx="28" fill="url(#bg)"/>
    <circle cx="272" cy="40" r="46" fill="${accent}" fill-opacity="0.22"/>
    <circle cx="48" cy="170" r="56" fill="#FFFFFF" fill-opacity="0.14"/>
    <text x="160" y="92" font-size="54" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
    <text x="160" y="142" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-weight="800" font-size="24" fill="#FFFFFF" text-anchor="middle" letter-spacing="-0.4">${safeTitle}</text>
    <text x="160" y="168" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#FFFFFF" fill-opacity="0.88" text-anchor="middle">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const GIF_PACK: GifSticker[] = [
  {
    id: "hey-there",
    label: "Hey there",
    caption: "Smooth opener",
    emoji: "👋",
    gradient: "from-[#FD297B] to-[#FF655B]",
    accent: "#FFD166",
    svgDataUri: createStickerSvg(
      "Hey there!",
      "Smooth opener",
      "👋",
      "#FD297B",
      "#FF655B",
      "#FFD166"
    ),
  },
  {
    id: "its-a-vibe",
    label: "It's a vibe",
    caption: "Instant chemistry",
    emoji: "✨",
    gradient: "from-[#6A11CB] to-[#2575FC]",
    accent: "#F472B6",
    svgDataUri: createStickerSvg(
      "It's a vibe",
      "Instant chemistry",
      "✨",
      "#6A11CB",
      "#2575FC",
      "#F472B6"
    ),
  },
  {
    id: "coffee-soon",
    label: "Coffee soon?",
    caption: "First date pitch",
    emoji: "☕",
    gradient: "from-[#9A5B3C] to-[#D99B66]",
    accent: "#FEF3C7",
    svgDataUri: createStickerSvg(
      "Coffee soon?",
      "First date pitch",
      "☕",
      "#9A5B3C",
      "#D99B66",
      "#FEF3C7"
    ),
  },
  {
    id: "chef-kiss",
    label: "10/10 taste",
    caption: "Approved",
    emoji: "🔥",
    gradient: "from-[#F97316] to-[#E11D48]",
    accent: "#FDE047",
    svgDataUri: createStickerSvg(
      "10/10 Taste",
      "Solid answer",
      "🔥",
      "#F97316",
      "#E11D48",
      "#FDE047"
    ),
  },
  {
    id: "lol-stop",
    label: "Wait, what?",
    caption: "Tell me more",
    emoji: "😂",
    gradient: "from-[#0EA5E9] to-[#6366F1]",
    accent: "#38BDF8",
    svgDataUri: createStickerSvg(
      "Wait, what?",
      "You have my attention",
      "😂",
      "#0EA5E9",
      "#6366F1",
      "#38BDF8"
    ),
  },
  {
    id: "heart-eyes",
    label: "Obsessed",
    caption: "Big fan already",
    emoji: "😍",
    gradient: "from-[#EC4899] to-[#F43F5E]",
    accent: "#FBCFE8",
    svgDataUri: createStickerSvg(
      "Obsessed",
      "Big fan already",
      "😍",
      "#EC4899",
      "#F43F5E",
      "#FBCFE8"
    ),
  },
  {
    id: "dinner-plan",
    label: "Tacos tonight",
    caption: "Zero hesitation",
    emoji: "🌮",
    gradient: "from-[#10B981] to-[#059669]",
    accent: "#A7F3D0",
    svgDataUri: createStickerSvg(
      "Tacos?",
      "Say the word",
      "🌮",
      "#10B981",
      "#059669",
      "#A7F3D0"
    ),
  },
  {
    id: "super-match",
    label: "Lucky match",
    caption: "Best swipe today",
    emoji: "💫",
    gradient: "from-[#4F46E5] to-[#EC4899]",
    accent: "#FDE68A",
    svgDataUri: createStickerSvg(
      "Lucky match",
      "Best swipe today",
      "💫",
      "#4F46E5",
      "#EC4899",
      "#FDE68A"
    ),
  },
];

export const SHORTCUT_HINTS: ShortcutHint[] = [
  { keyLabel: "←", action: "Nope", code: "ArrowLeft" },
  { keyLabel: "→", action: "Like", code: "ArrowRight" },
  { keyLabel: "↑", action: "Open Profile", code: "ArrowUp" },
  { keyLabel: "Enter", action: "Super Like", code: "Enter" },
  { keyLabel: "Space", action: "Next Photo", code: "Space" },
];
