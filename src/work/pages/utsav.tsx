// Utsav Kamboj: a brick wall opens on her, a floor plan becomes a house, and
// four shutters open on her series, her podcast plays in its studio. The house is the one drawn on her own site.
import { useRef, useState, type CSSProperties } from "react";
import { House } from "../house.js";
import { Shell } from "../Shell";
import { Draw, End, Open, Pin, calm, mix, seg, smooth, useFrame } from "../kit";
import { Grid, Img, Intro, Part, Phones, Pic, Proof, Wide } from "../story";
import { PHONE, rests, TOUCH } from "../../phone";
import { Wall } from "../heroes/Wall";
import { Tries } from "../tries";
import { Bricks, Speeds, Turn } from "./utsav-parts";
import "../../styles/pages/utsav.css";

function Build() {
  const prog = useRef(0);
  return (
    <Pin h={360} className="build" draw={(p, st) => {
      prog.current = p; const q = (s: string) => st.querySelector<HTMLElement>(s)!;
      q(".build-dusk").style.opacity = String(seg(p, 0.66, 0.74)); q(".build-lit").style.opacity = String(smooth(seg(p, 0.8, 0.9)));
      q(".build-a").style.opacity = String(1 - seg(p, 0.6, 0.68)); q(".build-b").style.opacity = String(seg(p, 0.72, 0.8));
    }}>
      <div className="build-art">
        <Draw only={() => Math.min(prog.current, 0.76).toFixed(4)} draw={(c, w, h) => { const p = prog.current; if (p < 0.76) House.draw(c, { x: 0, y: 0, w, h }, seg(p, -0.12, 0.26), seg(p, 0.3, 0.64), 1, 0.7); }} />
        <img className="fill build-dusk" src="/shots/utsav/dusk.webp" alt="" /><img className="fill build-lit" src="/shots/utsav/lit.webp" alt="" />
      </div>
      <p className="big build-a">Working with her starts as a <span className="tone">plan.</span></p>
      <p className="big build-b">And ends as a <span className="tone">home.</span></p>
    </Pin>
  );
}

// her brick house: the shutters open one after another as the wall comes up the screen
const WINS: [string, string, string, number, number, number][] = [   // reel, views, name, left, width, where the two leaves meet
  ["filler", "12.2M", "Filler slabs", 18.68, 24.27, 50.6], ["rattrap", "9.7M", "Rat trap bond", 63.95, 24.42, 51.5],
  ["redoxide", "3.5M", "Red oxide floors", 10.47, 24.49, 51.6], ["kadappa", "3.1M", "Kadappa stone", 55.45, 24.49, 51.6],
];
function Front() {
  const box = useRef<HTMLDivElement>(null);
  useFrame(box, () => {
    const el = box.current!, vh = window.innerHeight;
    el.querySelectorAll<HTMLElement>(".win-u").forEach((e, i) => {
      const b = e.parentElement!.getBoundingClientRect(), p = (vh - b.top) / (vh * 0.62 + b.height * 0.3), o = smooth(seg(p, 0.5 + (i % 2) * 0.12 + (PHONE ? 0 : Math.floor(i / 2) * 0.22), 0.78 + (i % 2) * 0.12 + (PHONE ? 0 : Math.floor(i / 2) * 0.22)));
      const [l, r] = e.querySelectorAll<HTMLElement>("i"); l.style.transform = `rotateY(${-o * 122}deg)`; r.style.transform = `rotateY(${o * 122}deg)`;
      const im = e.querySelector("img")!; im.style.transform = `scale(${mix(1.16, 1, o)})`; im.style.opacity = String(mix(0.25, 1, o));
      e.querySelector<HTMLElement>("p")!.style.opacity = String(seg(o, 0.5, 1)); e.style.setProperty("--lit", String(o));
    });
  });
  return (
    <div className="front-u" ref={box}>
      {[0, 1].map((h) => (
        <div key={h} className="front-half">
          <Img n={`utsav/front-${"lr"[h]}`} wide="(max-width: 760px) 110vw, 50vw" />
          {WINS.slice(h * 2, h * 2 + 2).map(([n, v, name, l, w, s], k) => (
            <div key={n} className="win-u" style={{ left: `${l}%`, width: `${w}%`, "--s": s, "--leaf": `url(/c/utsav/leaf-${h * 2 + k + 1}.webp)` } as CSSProperties}>
              <span><Img n={`utsav/bd-${n}`} alt={`Reel: ${name}`} wide="(max-width: 760px) 30vw, 13vw" /></span><i /><i />
              <p><b>{v}</b>{name}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const PODS: [string, string][] = [["homeindia", "HomeIndia"], ["hsc", "HSC Designs"], ["ltdf", "LTDF Studio"], ["firki", "Firki Studio"]];
function Studio() {
  const [on, setOn] = useState(0), box = useRef<HTMLDivElement>(null), next = useRef(0);
  useFrame(box, (t) => { if (!next.current) next.current = t + 3200; if (t > next.current && !calm()) { next.current = t + 3200; setOn((n) => (n + 1) % PODS.length); } });
  const go = (i: number) => { next.current = performance.now() + 9000; setOn((i + PODS.length) % PODS.length); };
  return (
    <div className="studio-u" ref={box} data-rise>
      <div className="studio-room"><Img n="utsav/room" wide="(max-width: 760px) 190vw, 98vw" />
        <div className="studio-screen">{PODS.map(([n, name], i) => <Img key={n} n={`utsav/pod-${n}`} alt={i === on ? `Episode with ${name}` : ""} className={i === on ? "is-on" : ""} wide="(max-width: 760px) 70vw, 38vw" />)}</div>
      </div>
      <div className="studio-pick">{PODS.map(([n, name], i) => <button key={n} className={i === on ? "is-on" : ""} onClick={() => go(i)}>{name}</button>)}</div>
    </div>
  );
}

const LINK: [string, string] = ["Open her media kit", "https://utsavkamboj.pages.dev"];
export default function Page() {
  return (
    <Shell>
      <Open className="wall-open" title={<>Brick by <span className="tone">brick.</span></>} hint="A site and media kit for architect Utsav Kamboj. Move the lamp across the wall." link={LINK}><Wall /></Open>
      <Intro facts={[["Designer", "Idea, design and art direction"], ["2026", "Live"], ["Brands", "Who it has to win over"], ["No framework", "Plain HTML, CSS and JavaScript"]]}>
        Utsav Kamboj is an architect who explains how India builds to 640K+ followers. She already had a media kit for brands, but her biggest reel was not in it. So I designed a new one, and made it feel like walking through a building.
      </Intro>
      <Wide film="/hero/utsav.mp4" />
      <Part title={<>Her best work was <span className="tone">missing.</span></>} text="This began as a redesign. Then I looked through her Instagram, and the kit was selling her short. Every brick here is worth the same number of views."><Bricks /></Part>
      <Part title={<>So her reels got a wall of <span className="tone">windows.</span></>} text="Built Desi is her series on Indian materials and craft. It was nowhere in the old kit. Now the numbers sit in an Indian wall, and the shutters swing open as you arrive." />
      <Front />
      <Part title={<>Three ways to <span className="tone">meet her.</span></>} text="Same words, same numbers, three finished themes. I built all of them, so we could choose with our eyes.">
        <Tries items={[
          { n: "utsav/theme-studio", name: "Studio", why: "Bright, in her real room, with the blue taken from her shirt. Clean, but you had to scroll to see her work.", at: "0 0" },
          { n: "utsav/theme-character", name: "Character", why: "The one nobody forgets. But she would have to like being a cartoon.", at: "72% 0" },
          { n: "utsav/theme-evening", name: "Evening", why: "Her reels and talks circle behind her. You see the work in the first second.", won: true, at: "50% 0" },
        ]} />
      </Part>
      <Part title={<>Getting her to <span className="tone">look at you.</span></>} text="On her site she turns to follow your pointer. The real photo is the middle picture. AI made the turned ones from it, and it took a few tries to keep her looking like herself.">
        <div className="turns">
          <figure data-rise><Turn /><figcaption><b>One take</b> {TOUCH ? "Slide over the picture." : "Move over the picture."} Head, hair, shirt and hands all turn together.</figcaption></figure>
          <div className="turns-tries" data-rise>
            <figure><div><Img n="utsav/turn-other" alt="An early AI portrait" wide="(max-width: 760px) 46vw, 26vw" /></div><figcaption><b>First try</b> A new portrait. It looked like somebody else.</figcaption></figure>
            <figure><div><Img n="utsav/turn-join" alt="An early version with the head joined to a still body" wide="(max-width: 760px) 46vw, 26vw" /></div><figcaption><b>Then</b> A moving head on a still body. They came apart.</figcaption></figure>
          </div>
        </div>
      </Part>
      <Part title={<>A talk is a room you <span className="tone">walk into.</span></>} text="She speaks at events, won a 40 Under 40 award, and was named among the 50 Most Powerful Women in her industry in 2023. On her site the talks hang along a corridor, and you walk past them.">
        <Grid>
          <Pic n="utsav/tedx" s={7} r="16 / 10" note={<><b>TEDxNICMAR</b> Speaker</>} at="40% 40%" />
          <Pic n="utsav/biennale" s={5} r="16 / 14" note={<><b>The India Biennale 2026</b> Speaker</>} at="50% 20%" d={1} />
          <Pic n="utsav/visionary" s={5} r="16 / 14" note={<><b>Ace Alpha Awards 2026</b> 40 Under 40</>} />
          <Pic n="utsav/cleanup" s={7} r="16 / 10" note={<><b>India Clean Up Confluence 2026</b> Panelist</>} at="50% 22%" d={1} />
        </Grid>
      </Part>
      <Part title={<>Five rooms for <span className="tone">one podcast.</span></>} text="Loud video covers in a grid fight each other. So I showed one at a time, and tried five places to hang it.">
        <Tries r="2000 / 1116" items={[
          { n: "utsav/room-court", name: "Evening screening", why: "A brick courtyard at dusk, with a row of empty chairs." },
          { n: "utsav/room-block", name: "Lit building", why: "One window per episode, and the big one hid the rest." },
          { n: "utsav/room-desk", name: "Drawing table", why: "The episode as a print, with her tools around it." },
          { n: "utsav/room-wall", name: "Curved wall", why: "The biggest covers of all." },
          { n: "utsav/room-studio", name: "Recording studio", why: "It says podcast before you read a word.", won: true },
        ]} />
      </Part>
      <Part title={<>The studio <span className="tone">won.</span></>} text="Two chairs, two mugs and the lamp left on. Pick an episode and the screen on the wall changes." />
      <Studio />
      <Build />
      <div className="made-u wrap"><p>The house, the brick front and the podcast rooms are pictures I made with AI. They are not her projects.</p></div>
      <Part title={<>Heavy, <span className="tone">then light.</span></>} text="The page looked right and ran badly on older computers. So I baked every blur and glow into the pictures. On an ordinary screen the download fell from 12.9 MB to 4.6 MB."><Speeds /><p className="speeds-note" data-rise>Measured on a simulated old computer, on the day of the fix.</p></Part>
      <Part title={<>On a phone it is a <span className="tone">new layout,</span> not a smaller one.</>} text="Brands open links from chat. The windows stack two by two, the talks become a swipe, and every number stays readable."><Phones n={["utsav/m1", "utsav/m2", "utsav/m3"]} alt="Her media kit on a phone" /></Part>
      <Proof items={[["640K+", "people follow her"], ["50M+", "views on her Built Desi series"], ["100+", "brands she has worked with"], ["10+", "publications have featured her"]]} />
      <div ref={rests} className="wall-u" aria-hidden="true">{["a", "b", "c"].map((n) => <div key={n}><Img n={`utsav/wall-${n}`} wide="170vw" /><Img n={`utsav/wall-${n}`} wide="170vw" /></div>)}</div>
      <End id="utsav" role="Designed by me, built with Claude." link={LINK} />
    </Shell>
  );
}
