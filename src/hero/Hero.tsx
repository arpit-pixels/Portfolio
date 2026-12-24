import { useEffect, useRef } from "react";
import { mountRing, type Slide } from "./ring";
import { mountPortrait } from "./portrait";
import { facing, useTheme } from "../theme/theme";
import { Cats } from "./Cats";
import { Wave } from "./Wave";
import { Resume } from "../sections/Resume";
import { lite } from "../phone";
import "./hero.css";

// the windows on the drum, in the order they come round
const SLIDES: Slide[] = [
  { name: "onBlue", url: "onblue.ai", poster: "/hero/onblue.jpg", video: "/hero/onblue.mp4" },
  { name: "WSUP.ai", url: "wsup.ai", poster: "/hero/wsup.jpg", video: "/hero/wsup.mp4", hold: 6200 },
  { name: "6labs", url: "6labs.ai", poster: "/hero/sixlabs.jpg", video: "/hero/sixlabs.mp4", hold: 5200 },
  { name: "BlueAI", url: "bluestacks.ai", poster: "/hero/bluestacksai.jpg", video: "/hero/bluestacksai.mp4", hold: 5200 },
  { name: "Hoichoi", url: "hoichoi.tv", poster: "/hero/hoichoi.jpg", video: "/hero/hoichoi.mp4", hold: 4800 },
  { name: "onBlue Dark", url: "concept", poster: "/hero/blueai.jpg", video: "/hero/blueai.mp4", hold: 4200 },
].map((s) => ({ ...s, poster: lite(s.poster), video: lite(s.video) }));

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
  </svg>
);

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLCanvasElement>(null);
  const th = useTheme(), show = useRef<(k: number) => void>(() => {});
  useEffect(() => mountRing(stage.current!, SLIDES, (k) => { facing.k = k; show.current(k); }), []);
  // a theme brings its own clothes and its own light; each window still shows in the glasses
  useEffect(() => {
    const portrait = mountPortrait(me.current!, th.id, SLIDES.length, facing.k);
    show.current = portrait.show;
    return () => portrait.destroy();
  }, [th]);

  return (
    <section className="hero" id="top">
      <div className="hero-stage">
        <div className="hero-world" aria-hidden="true" />
        <div className="hero-ring" ref={stage} aria-hidden="true" />
        <div className="hero-edge hero-edge--l" aria-hidden="true" />
        <div className="hero-edge hero-edge--r" aria-hidden="true" />
        <div className="hero-spot" aria-hidden="true" />
        <div className="hero-floor" aria-hidden="true" />
        <Wave />
        {th.id === "volt" && <Cats />}
        <canvas className="hero-me" ref={me} role="img" aria-label="Arpit Yadav" />
        <div className="hero-foot" aria-hidden="true" />
      </div>

      <div className="hero-copy wrap">
        <h1 className="hero-h1">
          <span className="hero-line">5 rounds of layoffs in 5 years.</span>
          <span className="hero-line">I’m the designer <span className="tone">they kept.</span></span>
        </h1>
        <p className="hero-lede">
          <strong>I’m Arpit Yadav, Lead Product Designer at BlueStacks.</strong> 36 designers became one, so I design
          the products, build the AI agents, ship the websites and make the videos.
        </p>
        <div className="hero-actions">
          <a className="btn btn-volt" href="#work">See the work <Arrow /></a>
          <Resume className="btn btn-ghost" />
        </div>
      </div>
    </section>
  );
}
