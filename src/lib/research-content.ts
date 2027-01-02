/**
 * Creative hub guidance. This is editorial content, not data: it is the same
 * for every workspace and makes no performance claims.
 */

export type PlatformGuide = {
  key: "meta" | "tiktok" | "google";
  name: string;
  bestFor: string;
  ageRange: string;
  budget: string;
};

export const PLATFORM_GUIDES: PlatformGuide[] = [
  {
    key: "meta",
    name: "Facebook / Meta",
    bestFor: "Broad audience reach, retargeting",
    ageRange: "25–65+",
    budget: "$50–$5,000+ a day",
  },
  {
    key: "tiktok",
    name: "TikTok",
    bestFor: "Viral potential, Gen Z and Millennials",
    ageRange: "16–34",
    budget: "$20–$2,000+ a day",
  },
  {
    key: "google",
    name: "Google Ads",
    bestFor: "High intent, bottom of the funnel",
    ageRange: "All ages",
    budget: "$100–$10,000+ a day",
  },
];

export type FunnelStage = {
  key: "tof" | "mof" | "bof";
  short: string;
  name: string;
  goal: string;
  content: string;
  metrics: string;
};

export const FUNNEL_STAGES: FunnelStage[] = [
  {
    key: "tof",
    short: "TOF",
    name: "Top of funnel",
    goal: "Brand awareness and reach",
    content: "Educational, entertaining, lifestyle",
    metrics: "CPM, reach, video views",
  },
  {
    key: "mof",
    short: "MOF",
    name: "Middle of funnel",
    goal: "Consideration and engagement",
    content: "Product demos, testimonials, UGC",
    metrics: "CTR, engagement rate, add to cart",
  },
  {
    key: "bof",
    short: "BOF",
    name: "Bottom of funnel",
    goal: "Conversion and retargeting",
    content: "Offers, urgency, social proof",
    metrics: "ROAS, CPA, purchase rate",
  },
];

export type Checklist = { key: "video" | "image" | "copy"; title: string; items: string[] };

export const CHECKLISTS: Checklist[] = [
  {
    key: "video",
    title: "Video ads",
    items: [
      "Hook viewers in the first 3 seconds",
      "Keep videos to 15–30 seconds",
      "Add captions — most viewers watch with the sound off",
      "Show the product in action",
      "End with a clear call to action",
    ],
  },
  {
    key: "image",
    title: "Image ads",
    items: [
      "Use high-contrast colours",
      "Keep text on the image light",
      "Show the product in a lifestyle setting",
      "Show more than one product angle",
      "State one clear value proposition",
    ],
  },
  {
    key: "copy",
    title: "Copywriting",
    items: [
      "Lead with the benefit, not the feature",
      "Use power words such as “proven” and “instant”",
      "Include social proof",
      "Create urgency with a time limit",
      "Use a single, clear call to action",
    ],
  },
];

export type UgcScript = { hook: string; formula: string[]; example: string };

export const UGC_SCRIPTS: UgcScript[] = [
  {
    hook: "I was skeptical, but…",
    formula: ["Doubt", "Discovery", "Transformation"],
    example: "I was skeptical about wireless headphones, but these changed everything. Here’s why…",
  },
  {
    hook: "Stop wasting money on…",
    formula: ["Problem", "Solution", "Proof"],
    example: "Stop wasting money on cheap speakers. Here’s what actually works…",
  },
  {
    hook: "Nobody tells you about…",
    formula: ["Secret", "Reveal", "Call to action"],
    example: "Nobody tells you about this feature until you buy it. Game changer…",
  },
];

/** Total guides in the hub, shown on the summary page. */
export const GUIDE_COUNT =
  PLATFORM_GUIDES.length + FUNNEL_STAGES.length + CHECKLISTS.length + UGC_SCRIPTS.length;

export const CREATIVE_TABS = [
  { key: "playbook", label: "Creative playbook", short: "Playbook" },
  { key: "practices", label: "Best practices", short: "Practices" },
  { key: "ugc", label: "UGC patterns", short: "UGC" },
  { key: "ideas", label: "Recommendations", short: "Ideas" },
] as const;

export type CreativeTab = (typeof CREATIVE_TABS)[number]["key"];
