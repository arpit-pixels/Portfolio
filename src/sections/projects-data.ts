// Everything on the work grid. `size` is the tile's shape on the 12-column bento.
export type Project = {
  id: string;
  name: string;
  kind: string;
  year: string;
  line: string;
  size: "hero" | "tall" | "half" | "third" | "small";
  video?: string;
  image?: string;
  fan?: string[];   // upright posters, held like cards
  at?: string;      // which part of the picture to keep
  stat?: [string, string];
  href?: string;
  agent?: true;     // the phone shows products and agents one at a time
};

export const PROJECTS: Project[] = [
  {
    id: "onblue", name: "onBlue", kind: "Website, brand, product", year: "2026", size: "hero",
    line: "UGC marketing platform: it makes the videos, creators post them. I designed the brand, the site and the whole signed-in product.",
    video: "/hero/onblue.mp4", image: "/hero/onblue.jpg",
    stat: ["Best in 15 years", "the CEO's words"], href: "https://onblue.ai",
  },
  {
    id: "wsup", name: "WSUP.ai", kind: "Lead UX, design system", year: "2025", size: "tall",
    line: "AI character platform. Design system of 132 components that a designer agent now reads from.",
    video: "/hero/wsup.mp4", image: "/hero/wsup.jpg", stat: ["1M+", "monthly visits"],
  },
  {
    id: "sixlabs", name: "6labs", kind: "Website, WebGL", year: "2026", size: "half",
    line: "Human players turning into their AI copies, one glass tile at a time. Geometry drawn in code.",
    video: "/hero/sixlabs.mp4", image: "/hero/sixlabs.jpg", href: "https://sixlabs-screen-library.vercel.app/6labs-fullview",
  },
  {
    id: "blueai", name: "BlueAI", kind: "Redesign", year: "2026", size: "half",
    line: "bluestacks.ai on the Volt design: homepage, application, dashboard and cash out.",
    video: "/hero/bluestacksai.mp4", image: "/hero/bluestacksai.jpg", href: "https://bluestacks.ai",
  },
  {
    id: "onblue-dark", name: "onBlue Dark", kind: "Landing page", year: "2026", size: "third",
    line: "Two hands, one human and one machine, drawn in particles. The work economy for digital and physical AI.",
    video: "/hero/blueai.mp4", image: "/hero/blueai.jpg",
  },
  {
    id: "hoichoi", name: "Hoichoi", kind: "Conversion study, redesign", year: "2026", size: "third",
    line: "Why a loved Bengali streaming product leaks at the paywall, with a connected demo and a narrated film.",
    video: "/hero/hoichoi.mp4", image: "/hero/hoichoi.jpg", href: "https://hoichoi-beta.vercel.app/plans/",
  },
  {
    id: "utsav", name: "Utsav Kamboj", kind: "Website, media kit", year: "2026", size: "third",
    line: "An architect's media kit, built as a place: she turns to you, a floor plan rises into a house.",
    video: "/hero/utsav.mp4", image: "/hero/utsav.jpg", href: "https://utsavkamboj.pages.dev",
  },
  {
    id: "designer-agent", agent: true, name: "Designer Agent", kind: "AI agent", year: "2025", size: "small",
    line: "An agent wired into our tokens that builds production-ready screens on its own.",
    image: "/shots/agent/tile.webp",
  },
  {
    id: "shorts-maker", agent: true, name: "Blue AI Shorts Maker", kind: "Skill", year: "2026", size: "small",
    line: "A brand and a number in, finished Shorts and Reels out: scouted, written, built and blind-checked.",
    fan: ["/shots/onblue/hot-air-balloon-dawn.jpg", "/shots/onblue/pm-ai-drama-cat.jpg", "/shots/onblue/dragon-finally-naps.jpg", "/shots/onblue/penguin-dad-polar-night.jpg", "/shots/onblue/comet-every-40-years.jpg"],
  },
  {
    id: "ai-channels", agent: true, name: "Four AI channels", kind: "Autonomous video", year: "2026", size: "small",
    line: "Nani Ne Kaha, Spotlight Soch, Block Masti, Red Pen Lab. Agents pick, make, review and schedule.",
    fan: ["/shots/channels/nani.jpg", "/shots/channels/spotlight.jpg", "/shots/channels/block.jpg", "/shots/channels/redpen.jpg"],
  },
  {
    id: "bluestacks", name: "BlueStacks", kind: "Website redesign", year: "", size: "small",
    line: "The homepage and the game page template of the world's #1 Android emulator.",
    image: "/img/bluestacks.jpg",
  },
  {
    id: "breakdown", agent: true, name: "Trailer Breakdown Generator", kind: "Open source", year: "2026", size: "small",
    line: "Any game trailer into a publish-ready breakdown video, through a self-correcting engine.",
    video: "/shots/breakdown/cut.mp4", image: "/shots/breakdown/s12.webp",
  },
  {
    id: "reddit-agent", agent: true, name: "Reddit Growth Agent", kind: "AI agent", year: "2025", size: "small",
    line: "Drafts, posts and learns from every comment on a real phone. Same loop, a second domain.",
    image: "/shots/reddit/tile.webp",
  },
  {
    id: "content-studio", agent: true, name: "Content Studio", kind: "AI agent", year: "2026", size: "small",
    line: "A topic in, an on-brand carousel and a narrated vertical video out, with a QA gate.",
    fan: ["/shots/studio/chatgpt-1b-users-1.webp", "/shots/studio/qwen-37-max-1.webp", "/shots/studio/china-295b-ai-1.webp", "/shots/studio/openai-dreaming-v3-1.webp"],
  },
  {
    id: "nowgg", name: "now.gg", kind: "Product design", year: "", size: "small",
    line: "Cloud gaming for 100M+ users: game discovery, detail pages and instant browser play.",
    fan: ["/shots/nowgg/p4.webp", "/shots/nowgg/p2.webp", "/shots/nowgg/p1.webp", "/shots/nowgg/p5.webp", "/shots/nowgg/p3.webp"],
  },
];
