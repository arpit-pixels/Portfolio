// Utsav Kamboj: she turns to the pointer, a floor plan becomes a house, and
// four shutters open on her series, her podcast plays in its studio. The house is the one drawn on her own site.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { House } from "../house.js";
import { Shell } from "../Shell";
import { Draw, End, Open, Pin, calm, clamp, mix, seg, smooth, useFrame, usePointer } from "../kit";
import { Grid, Img, Intro, Part, Phones, Pic, Proof, Wide } from "../story";
import { PHONE } from "../../phone";

const RING = ["tedxstage", "visionary", "conclavestage", "cleanup", "baicstage", "council", "foaid", "home"];
const picture = (src: string) => { const i = new Image(); i.src = src; return i; };
const ready = (i?: HTMLImageElement) => !!i?.complete && i.naturalWidth > 0;

// turn.webp: 24 heads, 6 across, from her left to her right, the same distance apart (tools/utsav.py)
function Turn() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true), at = useRef(11), pics = useRef<HTMLImageElement[]>([]);
  useEffect(() => { pics.current = [picture(PHONE ? "/shots/utsav/turn.webp" : "/c/utsav/turn.webp"), ...RING.map((n) => picture(`${PHONE ? "/shots" : "/c"}/utsav/ring-${n}.webp`))]; }, []);
  return (
    <div className="fill" ref={box}>
      <Draw draw={(c, w, h, t, dt) => {
        const P = ptr.current, [her, ...ring] = pics.current, look = P.inside ? clamp(P.nx * 1.25, -1, 1) : 0;
        at.current += (11 + look * (look < 0 ? 11 : 12) - at.current) * Math.min(1, dt / 130);
        // her pictures stand on a wall that curves around her
        const rw = PHONE ? w * 0.36 : Math.min(w * 0.14, h * 0.27), rh = rw * 1.25, y = h * (PHONE ? 0.3 : 0.27), n = ring.length;
        for (let i = 0; i < n; i++) {
          const x = (((i / n + t / 60000 - look * 0.02) % 1 + 1) % 1 - 0.5) * n * rw * 1.18, far = Math.abs(x) / (w / 2), im = ring[i];
          if (!ready(im) || Math.abs(x) > w / 2 + rw) continue;
          const s = 0.8 + 0.42 * far * far; c.globalAlpha = 0.85 * clamp((1.3 - far) / 0.5); c.drawImage(im, w / 2 + x * (1 + 0.12 * far * far) - (rw * s) / 2, y - (rh * s) / 2, rw * s, rh * s);
        }
        if (!ready(her)) return;
        const U = her.naturalWidth / 6, V = her.naturalHeight / 4;
        // two neighbouring heads, mixed, so she turns without steps
        const H = PHONE ? Math.min(h * 0.68, w * 1.5) : h * 0.86, W = H * 0.75, a = Math.floor(at.current), k = at.current - a, head = (i: number, o: number) => { c.globalAlpha = o; c.drawImage(her, (i % 6) * U, Math.floor(i / 6) * V, U, V, (w - W) / 2, h - H, W, H); };
        head(a, 1); if (k > 0.02 && a < 23) head(a + 1, k);
      }} />
    </div>
  );
}

function Build() {
  const prog = useRef(0);
  return (
    <Pin h={360} className="build" draw={(p, st) => {
      prog.current = p; const q = (s: string) => st.querySelector<HTMLElement>(s)!;
      q(".build-dusk").style.opacity = String(seg(p, 0.66, 0.74)); q(".build-lit").style.opacity = String(smooth(seg(p, 0.8, 0.9)));
      q(".build-a").style.opacity = String(1 - seg(p, 0.6, 0.68)); q(".build-b").style.opacity = String(seg(p, 0.72, 0.8));
    }}>
      <div className="build-art">
        <Draw draw={(c, w, h) => { const p = prog.current; if (p < 0.76) House.draw(c, { x: 0, y: 0, w, h }, seg(p, -0.12, 0.26), seg(p, 0.3, 0.64), 1, 0.7); }} />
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

const PODS: [string, string][] = [["ardete", "Studio Ardete"], ["cds", "Custom Design Stories"], ["hsc", "HSC Designs"], ["homeindia", "HomeIndia"], ["ltdf", "LTDF Studio"], ["firki", "Firki Studio"]];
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
      <Open className="turn" title={<>She turns <span className="tone">to you.</span></>} hint="Move over her, left to right."><Turn /></Open>
      <Intro link={LINK} facts={[["Design and code", "What I did, start to finish"], ["2026", "Live and in use"], ["Brands", "Who it has to win over"], ["No framework", "Plain HTML, CSS and JavaScript"]]}>
        Utsav Kamboj is an architect who explains how India builds to 640K+ followers. She needed one page to send to brands. Most creators send a PDF. I built her a place.
      </Intro>
      <Wide film="/hero/utsav.mp4" />
      <Part title={<>Her reels live behind real <span className="tone">windows.</span></>} text="Built Desi is her series on Indian materials and craft. So the numbers sit in an Indian wall, and the shutters swing open as you arrive." />
      <Front />
      <Part title={<>A talk is a room you <span className="tone">walk into.</span></>} text="TEDx, The India Biennale, a 40 Under 40 award. On her site they hang along a corridor, and you walk past them.">
        <Grid>
          <Pic n="utsav/tedx" s={7} r="16 / 10" note={<><b>TEDxNICMAR</b> Speaker</>} at="40% 40%" />
          <Pic n="utsav/biennale" s={5} r="16 / 14" note={<><b>The India Biennale 2026</b> Speaker</>} at="50% 20%" d={1} />
          <Pic n="utsav/visionary" s={5} r="16 / 14" note={<><b>Ace Alpha Awards 2026</b> 40 Under 40</>} />
          <Pic n="utsav/cleanup" s={7} r="16 / 10" note={<><b>India Clean Up Confluence 2026</b> Panelist</>} at="50% 22%" d={1} />
        </Grid>
      </Part>
      <Part title={<>The podcast plays in its own <span className="tone">studio.</span></>} text="Two chairs, two mugs and the lamp left on. Pick an episode and the screen on the wall changes." />
      <Studio />
      <Build />
      <Part title={<>On a phone it is a <span className="tone">new layout,</span> not a smaller one.</>} text="Brands open links from chat. The windows stack two by two, the talks become a swipe, and every number stays readable."><Phones n={["utsav/m1", "utsav/m2", "utsav/m3"]} alt="Her media kit on a phone" /></Part>
      <Proof items={[["640K+", "people follow her"], ["50M+", "views on her Built Desi series"], ["100+", "brands she has worked with"]]} />
      <div className="wall-u" aria-hidden="true">{["a", "b", "c"].map((n) => <div key={n}><Img n={`utsav/wall-${n}`} wide="170vw" /><Img n={`utsav/wall-${n}`} wide="170vw" /></div>)}</div>
      <End id="utsav" role="Idea, design, art direction and every line of code, by me." link={LINK} />
    </Shell>
  );
}
