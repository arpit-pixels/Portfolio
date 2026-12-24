// now.gg: an endless field of games. Drag to wander; tap one and you are
// already playing.
import { useEffect, useRef, useState } from "react";
import "../../styles/pages/nowgg.css";
import { Shell } from "../Shell";
import { clamp, mix, seg, smooth, usePointer, Draw, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, List, Compare, Proof } from "../story";
import { Arrow, Go } from "../../router";
import { Clear } from "./nowgg-parts";

const S = "/shots/nowgg/";
// a game's picture with its corners already cut: cutting a hundred of them on every frame is what made this slow
const rounded = (src: string) => {
  const o = document.createElement("canvas"), im = new Image(); o.width = 0;
  im.onload = () => { const s = Math.min(320, im.naturalWidth); o.width = o.height = s; const c = o.getContext("2d")!; c.beginPath(); c.roundRect(0, 0, s, s, s * 0.2); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(im, 0, 0, s, s); };
  im.src = src; return o;
};
function Field() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true), [play, setPlay] = useState(false);
  const st = useRef({ im: [] as HTMLCanvasElement[], x: 0, y: 0, vx: 0.5, vy: 0.3, px: 0, py: 0, held: false, moved: 0 });
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPlay(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return (
    <div className="fill games" ref={box} onClick={() => { if (st.current.moved < 6) setPlay(!play); }}>
      <Draw draw={(c, w, h) => {
        const o = st.current, p = ptr.current;
        if (!o.im.length) for (let i = 1; i <= 16; i++) o.im.push(rounded(`${S}g${i}.webp`));
        if (p.down) { if (!o.held) o.moved = 0; else { o.vx = p.x - o.px; o.vy = p.y - o.py; o.moved += Math.abs(o.vx) + Math.abs(o.vy); } o.held = true; o.px = p.x; o.py = p.y; }
        else { o.held = false; const f = 0.96; o.vx = o.vx * f + -p.nx * 1.3 * (1 - f); o.vy = o.vy * f + -p.ny * 1.0 * (1 - f); if (!p.inside) { o.vx += 0.02; o.vy += 0.012; } }
        o.x += o.vx; o.y += o.vy;
        const g = clamp(w / 9, 92, 150), cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy);
        const x0 = Math.floor((-cx * 1.5 - o.x) / g), y0 = Math.floor((-cy * 1.5 - o.y) / g), nx = Math.ceil((w * 1.5) / g) + 2, ny = Math.ceil((h * 1.5) / g) + 2;
        for (let j = y0; j < y0 + ny; j++) for (let i = x0; i < x0 + nx; i++) {
          const fx = i * g + o.x + (j % 2 ? g / 2 : 0), fy = j * g + o.y, d = Math.hypot(fx, fy), k = 1 - 0.34 * clamp(d / (R * 1.4)) ** 1.6;
          const x = cx + fx * k, y = cy + fy * k; if (x < -g || y < -g || x > w + g || y > h + g) continue;
          const near = p.inside ? clamp(1 - Math.hypot(x - p.x, y - p.y) / 210) : 0, s = g * (0.7 * k * k + near * 0.42), im = o.im[(((i * 5 + j * 11) % 16) + 16) % 16];
          if (!im.width) continue;
          c.globalAlpha = clamp(k * 1.5 - 0.62 + near); c.drawImage(im, x - s / 2, y - s / 2, s, s);
        }
        c.globalAlpha = 1;
      }} />
      {play && <div className="play"><img src={S + "player.webp"} alt="A game running in the browser, one click after choosing it" /><p>No download. No install. You're in.</p></div>}
    </div>
  );
}

export default function Page() {
  return (
    <Shell solid>
      <Open title={<>1,000 games.<br />Now <span className="tone">what?</span></>} hint="now.gg, phone games in a browser tab. Drag to wander, click one to play." link={["Visit now.gg", "https://now.gg"]}><Field /></Open>
      <Intro facts={[["Lead designer", "Discovery, game pages, player"], ["2019 to 2024", "Five years"], ["100M+ users", "PR Newswire, March 2024"], ["Under 30 seconds", "To your first game"]]}>
        now.gg runs phone games inside a browser tab. No download, no install. Other cloud gaming services sold speed, and assumed you already knew what to play. I designed for everyone who does not.
      </Intro>
      <Part title={<>We tried search. People <span className="tone">wandered.</span></>} text="The first homepage was one big, clean search box. People stared at it. A bored person does not know the name of the game they want. So I went back to the PM, and the page became shelves you can walk along. Drag the line.">
        <Compare a="nowgg/search" b="nowgg/shelf" r="2000 / 1023" says={["Search, as a sketch", "Shelves"]} start={56} />
      </Part>
      <Part title={<>Three rows, <span className="tone">then stop.</span></>} text="An endless feed keeps you scrolling. We wanted you playing.">
        <Grid><Pic n="nowgg/live" pat="0 0" kind="site" r="2000 / 830" at="50% 0" note={<><b>Home, live today</b> The side panel came later.</>} /></Grid>
        <List items={[["Hot, in circles.", "Borrowed from stories. Everybody already knows how to tap one."], ["Top, then popular.", "Big pictures, short names. Nothing to read before you pick."], ["Categories at the bottom.", "Most people are not filtering. They are bored. So the filter waits."]]} />
      </Part>
      <Part side title={<>One pink <span className="tone">button.</span></>} text="The first game page tried to do seven jobs at once, and Play got lost in the noise. I did not redesign it. I deleted. Now the game fills the page, and the one big pink button is always Play.">
        <Clear /></Part>
      <Part side flip title={<>Then get out of <span className="tone">the way.</span></>} text="Press it, and the game is running in the same tab. No launcher. No second screen.">
        <Pic n="nowgg/running" pat="50% 50%" kind="site" r="16 / 10" /></Part>
      <Part title={<>Browse, pick, <span className="tone">play.</span></>} text="The same steps in one hand. The circles stay, the shelf gets narrower, and the button gets closer to your thumb." />
      <Pin h={220} className="phones" draw={(p, st, t) => {
        st.querySelectorAll<HTMLElement>("img").forEach((e, i) => { const n = i - 0.5, k = smooth(seg(p, -0.3 + i * 0.05, 0.14 + i * 0.05)), z = seg(p, 0.6, 1); e.style.transform = `translate(-50%,-50%) perspective(1300px) translate3d(${mix(0, n * 25, k)}vw,${mix(90, 0, k) - z * (i + 1) * 3 + Math.sin(t / 1300 + i) * 0.8}vh,0) rotateY(${mix(0, n * -20, k)}deg) rotateZ(${n * k * 4}deg)`; });
      }}>{["p-home", "p-game"].map((n) => <img key={n} src={`/c/nowgg/${n}.webp`} alt="" />)}</Pin>
      <Part side title={<>A thousand games, <span className="tone">one frame.</span></>} text="The page around the game stays dark and quiet, and nothing in it moves from one game to the next. The game brings the colour.">
        <Pic n="nowgg/game2" full kind="site" r="16 / 10" /></Part>
      <Part title={<>Then more games <span className="tone">got started.</span></>} text="Once shelves replaced search, more people started a game. Once the game page made one offer, more of them pressed Play. Other things were changing too, so I claim the direction and not a percentage." />
      <Proof items={[["<30s", "to your first game"], ["100M+", "people on the platform"], ["10M", "visits a month, roughly"]]} />
      <Part title={<>Two years later, I rebuilt it <span className="tone">in code.</span></>} text={<>In June 2026 I went back and made a design copy of now.gg for developers: the homepage, the game player, and a live guide to every colour, button and pattern. My Designer Agent helps me keep it up to date.<span className="ng-go"><a className="btn btn-volt" href="https://nowgg-screen-library.vercel.app/style-guide" target="_blank" rel="noreferrer">Open the guide <Arrow /></a><Go to="/work/designer-agent" className="btn btn-ghost">Meet the agent</Go></span></>}>
        <Grid>
          <Pic n="nowgg/guide-colours" full s={7} kind="site" r="2000 / 1066" note={<><b>Colours</b> The company's own system, written down as working code.</>} />
          <Pic n="nowgg/guide-parts" full s={5} kind="site" r="1520 / 1207" d={1} note={<><b>Parts</b> Real buttons and tiles, not pictures of them.</>} />
        </Grid>
      </Part>
      <End id="nowgg" role="Lead product designer: discovery, game pages and the in-browser player, 2019 to 2024. Rebuilt in code, 2026." link={["Visit now.gg", "https://now.gg"]} />
    </Shell>
  );
}
