export type Platform = {
  id: "meta" | "tiktok" | "snapchat";
  name: string;
  colorClass: string;
  placements: string[];
};

export const platforms: Platform[] = [
  {
    id: "meta",
    name: "Meta",
    colorClass: "text-meta",
    placements: ["Facebook Feed", "Instagram Reels", "Stories", "Audience Network"],
  },
  {
    id: "tiktok",
    name: "TikTok",
    colorClass: "text-tiktok",
    placements: ["For You Feed", "Spark Ads", "TopView", "Search Ads"],
  },
  {
    id: "snapchat",
    name: "Snapchat",
    colorClass: "text-snapchat",
    placements: ["Snap Ads", "Story Ads", "Collection Ads", "AR Lenses"],
  },
];

export type StageId = "research" | "creative" | "launch" | "automation" | "reporting";

export type Stage = {
  /** Also the anchor id of the chapter on the homepage. */
  id: StageId;
  /** Short step name, used in the navigation and the step markers. */
  label: string;
  title: string;
  body: string;
  points: { lead: string; text: string }[];
};

/**
 * The five steps of a campaign, in working order. Research and Create describe
 * what those screens do today; Launch, Automate and Report carry over the
 * existing ads copy.
 */
export const stages: Stage[] = [
  {
    id: "research",
    label: "Research",
    title: "Start with what your competitors just changed",
    body: "Add the competitors you care about and pick the products to compare. Price intelligence puts their prices beside yours, sorts price drops, promotions and increases by urgency, and suggests a response to each one.",
    points: [
      { lead: "Competitor tracking", text: "Follow up to 8 competitors and choose which products to compare." },
      { lead: "Price alerts", text: "Log your answer to each change: match price, value bundle or premium positioning." },
      { lead: "Pricing matrix", text: "See every product marked Lowest price, Competitive or Review." },
    ],
  },
  {
    id: "creative",
    label: "Create",
    title: "Turn the research into a creative brief",
    body: "The Creative hub keeps the playbook next to the research. Every price change comes with a campaign idea that follows the response you logged, plus the structure and checklists to brief it properly.",
    points: [
      { lead: "Platform guide", text: "Audience, age range and budget starting points for choosing where a campaign runs." },
      { lead: "Funnel template", text: "Top, middle and bottom of funnel, each with its goal, content and metrics." },
      { lead: "Checklists and UGC scripts", text: "Best practices for video, image and copy, and script patterns to adapt." },
    ],
  },
  {
    id: "launch",
    label: "Launch",
    title: "Build the campaign once, launch on three platforms",
    body: "Stop juggling three ads managers. AdOrbit speaks each platform’s native API and handles the differences between them for you.",
    points: [
      { lead: "One-click cross-platform launch", text: "Publish to Meta, TikTok and Snapchat together, with formats, placements and specs adapted per platform." },
      { lead: "Audience sync and mirroring", text: "Push CRM segments and lookalikes to every platform, and keep exclusion lists in sync." },
      { lead: "No rebuild", text: "Connect an ad account and your existing campaigns, ad sets, audiences and pixels come with it." },
    ],
  },
  {
    id: "automation",
    label: "Automate",
    title: "Every ad dollar goes where it converts.",
    body: "AdOrbit watches your Meta, TikTok & Snapchat campaigns nonstop and rebalances budget toward winning ads every hour — automatically, inside guardrails you set.",
    points: [
      { lead: "Automated budget reallocation", text: "Spend shifts toward the platforms, ad sets and creatives with the best CPA or ROAS." },
      { lead: "Creative fatigue detection", text: "Tired creatives are flagged and fresh variants rotate in before performance drops." },
      { lead: "Custom automation rules", text: "Pause above target CPA, scale on ROAS thresholds, duplicate winners. No scripts." },
    ],
  },
  {
    id: "reporting",
    label: "Report",
    title: "Report the ROAS, and the market behind it",
    body: "One dashboard covers spend, CPA, ROAS and creative performance across all three platforms. The competitive intelligence report adds the market side, ready to hand to a client or a manager.",
    points: [
      { lead: "Cross-channel dashboard", text: "Spend, conversions, CPA and ROAS for every platform in one view." },
      { lead: "Competitive intelligence report", text: "An executive summary, key findings, pricing overview and suggested responses." },
      { lead: "Export it your way", text: "Print or save as PDF, download the CSV, or email a summary." },
    ],
  },
];

export type Audience = {
  id: "agencies" | "in-house" | "ecommerce";
  title: string;
  pitch: string;
  points: string[];
};

export const audiences: Audience[] = [
  {
    id: "agencies",
    title: "Agencies",
    pitch: "Walk into the client meeting with the market picture, the plan and the numbers.",
    points: [
      "Competitive reports to print, save as PDF or export as CSV",
      "One repeatable process for every account your team runs",
      "Automation rules that keep watching budgets after hours",
    ],
  },
  {
    id: "in-house",
    title: "In-house marketing teams",
    pitch: "Go from a competitor’s price move to a briefed campaign without switching tools.",
    points: [
      "Price alerts sorted by urgency, each with a suggested response",
      "Campaign ideas that follow the response you logged",
      "Spend, CPA and ROAS for every platform in one dashboard",
    ],
  },
  {
    id: "ecommerce",
    title: "E-commerce brands",
    pitch: "Know where your prices stand before you put budget behind a product.",
    points: [
      "Your price beside each competitor’s, product by product",
      "A clear position on every product: Lowest price, Competitive or Review",
      "Budget that moves toward the ads that convert",
    ],
  },
];

export const stats = [
  { value: "32%", label: "average CPA reduction in 60 days" },
  { value: "11h", label: "saved per media buyer, per week" },
  { value: "3×", label: "faster campaign launches" },
  { value: "$40M+", label: "ad spend managed monthly" },
];

export const testimonials = [
  {
    quote:
      "We manage 40+ client accounts across Meta and TikTok. AdOrbit's budget automation cut our average CPA by 28% and gave my team their evenings back.",
    name: "Sarah Okafor",
    role: "Head of Paid Social, Brightline Agency",
  },
  {
    quote:
      "Launching on Snapchat used to be an afterthought because of the overhead. Now we mirror our winning Meta campaigns there in minutes — it's become our cheapest channel.",
    name: "Diego Ramírez",
    role: "Growth Lead, Loop Commerce",
  },
  {
    quote:
      "The creative fatigue alerts alone pay for the platform. We stopped burning spend on tired ads and our ROAS is up 41% quarter over quarter.",
    name: "Mei-Ling Chen",
    role: "Performance Marketing Director, Vanta Apparel",
  },
];

export type Plan = {
  name: string;
  price: string;
  annualPrice: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
};

export const plans: Plan[] = [
  {
    name: "Starter",
    price: "$249",
    annualPrice: "$207",
    period: "/month",
    description: "For in-house teams getting started with automation.",
    features: [
      "Up to $25k monthly ad spend",
      "Meta, TikTok & Snapchat",
      "10 automation rules",
      "Cross-channel dashboard",
      "Email support",
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$649",
    annualPrice: "$541",
    period: "/month",
    description: "For scaling brands and small agencies.",
    features: [
      "Up to $150k monthly ad spend",
      "Unlimited automation rules",
      "Creative fatigue detection",
      "Audience sync & mirroring",
      "Slack reports & alerts",
      "Priority support",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    annualPrice: "Custom",
    period: "",
    description: "For agencies and brands with serious volume.",
    features: [
      "Unlimited ad spend",
      "Multi-workspace & client seats",
      "API access & custom integrations",
      "Dedicated account manager",
      "SLA & SSO/SAML",
    ],
    cta: "Talk to sales",
    highlighted: false,
  },
];

export const faqs = [
  {
    question: "What does AdOrbit cover?",
    answer:
      "The whole campaign workflow in one workspace: competitor and price research, a creative hub for planning, campaign launches on Meta, TikTok and Snapchat, automation rules, and reporting. Use all five steps or start with the one you need most.",
  },
  {
    question: "Which platforms does AdOrbit support?",
    answer:
      "AdOrbit connects natively to Meta Ads (Facebook & Instagram), TikTok Ads Manager, and Snapchat Ads Manager via their official marketing APIs. Google and LinkedIn support are on our roadmap.",
  },
  {
    question: "Where does the market research data come from?",
    answer:
      "During early access, every workspace starts with a sample data set that is clearly labelled in the app. It lets you try the full research workflow: tracking competitors, working through price alerts, logging responses and exporting reports. Live competitor price feeds aren’t connected yet.",
  },
  {
    question: "Do I need to rebuild my existing campaigns?",
    answer:
      "No. When you connect an ad account, AdOrbit imports your existing campaigns, ad sets, audiences, and pixels. You can apply automation rules to live campaigns immediately without relaunching anything.",
  },
  {
    question: "How does automated budget reallocation work?",
    answer:
      "You set a target CPA or ROAS per campaign or per platform. AdOrbit checks performance hourly and shifts budget from underperforming ad sets to the ones beating your target, within guardrails you define — like maximum daily change or minimum spend floors.",
  },
  {
    question: "Is my ad account data safe?",
    answer:
      "Yes. AdOrbit uses read/write scopes granted through each platform's official OAuth flow — we never see your passwords. Data is encrypted in transit and at rest, and we're SOC 2 Type II compliant.",
  },
  {
    question: "Can agencies manage multiple client accounts?",
    answer:
      "Yes. Growth and Enterprise plans support multiple workspaces, so each client's ad accounts, rules, and reports stay separate, with role-based access for your team and read-only views for clients.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Every plan starts with a 14-day free trial with full features and no credit card required. You can also book a demo and we'll set up your first automations with you.",
  },
];

export const trustedBy = [
  "Brightline",
  "Loop Commerce",
  "Vanta Apparel",
  "Northbeam Goods",
  "Klick Media",
  "Solstice Beauty",
  "Ferra Digital",
  "Pinnacle DTC",
];
