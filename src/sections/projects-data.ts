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
  group: "blue" | "products" | "agents";   // three grids on a wide screen, one at a time on a phone
};

export const PROJECTS: Project[] = [
  {
    id: "onblue", group: "blue", name: "onBlue", kind: "Website, brand, product", year: "2026", size: "hero",
    line: "UGC marketing platform: it makes the videos, creators post them. I designed the brand, the site and the whole signed-in product.",
    video: "/hero/onblue.mp4", image: "/hero/onblue.jpg",
    href: "https://onblue.ai",
  },
  {
    id: "onblue-dark", group: "blue", name: "onBlue Dark", kind: "Landing page", year: "2026", size: "tall",
    line: "Two hands, one human and one machine, drawn in particles. The work economy for digital and physical AI.",
    video: "/hero/blueai.mp4", image: "/hero/blueai.jpg", href: "https://blueai-screen-library.vercel.app/experiments/onblue-dark-v1/index.html",
    stat: ["Best in 15 years", "the CEO's words"],
  },
  {
    id: "blueai-app", group: "blue", name: "BlueAI desktop app", kind: "Desktop app", year: "2026", size: "half",
    line: "One assistant, four looks: from gradients, to a terminal, to a calm app that shows you what it is doing.",
    image: "/hero/blueai-app.jpg",
  },
  {
    id: "blueai", group: "blue", name: "BlueAI website", kind: "Website, signed-in product", year: "2026", size: "half",
    line: "bluestacks.ai on the Volt design: homepage, application, dashboard and cash out.",
    video: "/hero/bluestacksai.mp4", image: "/hero/bluestacksai.jpg", href: "https://bluestacks.ai",
    stat: ["Best in 15 years", "the CEO's words"],
  },
  {
    id: "utsav", group: "products", name: "Utsav Kamboj", kind: "Website, media kit", year: "2026", size: "hero",
    line: "An architect's media kit, built as a place: she turns to you, a floor plan rises into a house.",
    video: "/hero/utsav.mp4", image: "/hero/utsav.jpg", href: "https://utsavkamboj.pages.dev",
  },
  {
    id: "wsup", group: "products", name: "WSUP.ai", kind: "Lead UX, design system", year: "2024 to 2026", size: "tall",
    line: "AI character platform. Design system of 132 components that a designer agent now reads from.",
    video: "/hero/wsup.mp4", image: "/hero/wsup.jpg", stat: ["1.79M", "visits a month"],
  },
  {
    id: "sixlabs", group: "products", name: "6labs", kind: "Website, WebGL", year: "2026", size: "half",
    line: "Human players turning into their AI copies, one glass tile at a time. Geometry drawn in code.",
    video: "/hero/sixlabs.mp4", image: "/hero/sixlabs.jpg", href: "https://sixlabs-screen-library.vercel.app/6labs-fullview",
  },
  {
    id: "hoichoi", group: "products", name: "Hoichoi", kind: "Conversion study, redesign", year: "2026", size: "half",
    line: "Why a loved Bengali streaming product leaks at the paywall, with a connected demo and a narrated film.",
    image: "/hero/hoichoi.jpg", href: "https://hoichoi-beta.vercel.app/plans/",
  },
  {
    id: "bluestacks", group: "products", name: "BlueStacks", kind: "Website redesign", year: "", size: "half",
    line: "The homepage and the game page template of the world's #1 Android emulator.",
    image: "/c/bluestacks/home-after-top.webp",
  },
  {
    id: "nowgg", group: "products", name: "now.gg", kind: "Product design", year: "", size: "half",
    line: "Cloud gaming for 100M+ users: game discovery, detail pages and instant browser play.",
    image: "/c/nowgg/card.webp",
  },
  {
    id: "designer-agent", group: "agents", name: "Designer Agent", kind: "AI agent", year: "2026", size: "third",
    line: "An apprentice that learns my taste and draws real screens from it. Hours became minutes.",
    image: "/shots/agent/tile.webp",
  },
  {
    id: "shorts-maker", group: "agents", name: "Blue AI Shorts Maker", kind: "Skill", year: "2026", size: "third",
    line: "A brand and a number in, finished Shorts and Reels out: scouted, written, built and blind-checked.",
    fan: ["/shots/onblue/hot-air-balloon-dawn.jpg", "/shots/onblue/ferris-wheel-operator-midnight.jpg", "/shots/onblue/dragon-finally-naps.jpg", "/shots/onblue/penguin-dad-polar-night.jpg", "/shots/onblue/comet-every-40-years.jpg"],
  },
  {
    id: "ai-channels", group: "agents", name: "Four AI channels", kind: "Autonomous video", year: "2026", size: "third",
    line: "Nani Ne Kaha, Spotlight Soch, Block Masti, Red Pen Lab. Agents pick, make, review and schedule.",
    fan: ["/shots/channels/nani.jpg", "/shots/channels/spotlight.jpg", "/shots/channels/block.jpg", "/shots/channels/redpen.jpg"],
  },
  {
    id: "breakdown", group: "agents", name: "Trailer Breakdown Generator", kind: "Open source", year: "2026", size: "third",
    line: "Any game trailer into a publish-ready breakdown video, through a self-correcting engine.",
    video: "/shots/breakdown/cut.mp4", image: "/shots/breakdown/s12.webp",
  },
  {
    id: "reddit-agent", group: "agents", name: "Reddit Growth Agent", kind: "AI agent", year: "2026", size: "third",
    line: "Writes and posts on a real phone, and learns from the replies. Same loop, a second domain.",
    image: "/shots/reddit/tile.webp",
  },
  {
    id: "content-studio", group: "agents", name: "Content Studio", kind: "AI agent", year: "2026", size: "third",
    line: "A topic in, an on-brand carousel and a narrated vertical video out, with a QA gate.",
    fan: ["/shots/studio/openai-dreaming-v3-1.webp", "/shots/studio/qwen-37-max-1.webp", "/shots/studio/china-295b-ai-1.webp", "/shots/studio/openai-dreaming-v3-3.webp"],
  },
];
