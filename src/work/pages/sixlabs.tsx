// 6labs: a floor of players. Touch one and it becomes its model; click and a
// wave converts the whole floor.
import { useRef, type CSSProperties } from "react";
import "../../styles/pages/sixlabs.css";
import { Shell } from "../Shell";
import { clamp, seg, smooth, usePointer, Draw, Pin, Open, End } from "../kit";
import { Tries } from "../tries";
import { Arrow } from "../../router";
import { Intro, Part, Pic, Grid, Img, Wide, Proof } from "../story";
import { Race } from "./sixlabs-parts";

const S = "/shots/sixlabs/", N = 27;
function Floor() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true);
  const st = useRef<{ im: [HTMLImageElement, HTMLImageElement][]; v: Map<string, number>; wave: { t: number; x: number; y: number; to: number } | null; was: number }>({ im: [], v: new Map(), wave: null, was: 0 });
  return (
    <div className="fill floor" ref={box}>
      <Draw draw={(c, w, h, t, dt) => {
        const o = st.current, p = ptr.current;
        if (!o.im.length) for (let i = 1; i <= N; i++) { const a = new Image(), b = new Image(); a.src = `${S}h${i}.webp`; b.src = `${S}a${i}.webp`; o.im.push([a, b]); }
        const tw = clamp(w / 6.4, 130, 250), th = tw * 0.58;
        if (p.clicks !== o.was) { const to = o.wave ? 1 - o.wave.to : 1; o.wave = { t, x: p.x, y: p.y, to }; }
        o.was = p.clicks;
        c.fillStyle = "#e9ecf1"; c.fillRect(0, 0, w, h);
        const cols = Math.ceil(w / tw) + 2, rows = Math.ceil(h / (th / 2)) + 4, drift = (t / 60) % th;
        const row0 = Math.floor(t / 60 / th);
        for (let r = -2; r < rows; r++) for (let q = -1; q < cols; q++) {
          const gr = r - row0 * 2, odd = ((gr % 2) + 2) % 2;
          const x = q * tw + (odd ? tw / 2 : 0), y = r * (th / 2) + drift, key = `${q}:${gr}`;
          const near = p.inside && Math.abs(p.x - x) / (tw / 2) + Math.abs(p.y - y) / (th / 2) < 1;
          let goal = o.v.get(key + "g") ?? 0;
          if (near) goal = 1;
          if (o.wave && Math.hypot(x - o.wave.x, y - o.wave.y) < (t - o.wave.t) * 1.1) { if (o.v.get(key + "w") !== o.wave.t) { goal = o.wave.to; o.v.set(key + "w", o.wave.t); } }
          o.v.set(key + "g", goal);
          const v = (o.v.get(key) ?? 0) + (goal - (o.v.get(key) ?? 0)) * Math.min(1, dt / 130); o.v.set(key, v);
          const flash = Math.sin(clamp(v) * Math.PI), lift = (near ? 14 : 0) + flash * 26, g = 7;
          const dia = (yy: number) => { c.beginPath(); c.moveTo(x, yy - th / 2 + g); c.lineTo(x + tw / 2 - g * 1.6, yy); c.lineTo(x, yy + th / 2 - g); c.lineTo(x - tw / 2 + g * 1.6, yy); c.closePath(); };
          c.fillStyle = flash > 0.05 ? "rgba(26,109,255,.35)" : "#cfd5de"; dia(y + 8); c.fill();
          c.fillStyle = flash > 0.05 ? `rgb(${255 - flash * 229},${255 - flash * 146},255)` : v > 0.5 ? "#dbe9ff" : "#fff"; dia(y - lift); c.fill();
          const pair = o.im[((q * 7 + gr * 11) % N + N) % N], s = tw * 0.62;
          c.globalAlpha = 1 - v; if (v < 0.99 && pair[0].naturalWidth) c.drawImage(pair[0], x - s / 2, y - lift - s * 0.8, s, s);
          c.globalAlpha = v; if (v > 0.01 && pair[1].naturalWidth) c.drawImage(pair[1], x - s / 2, y - lift - s * 0.8, s, s);
          c.globalAlpha = 1;
        }
        if (o.v.size > 9000) o.v.clear();
      }} />
    </div>
  );
}

// image models could not hold the grid straight. Code could.
function Bend() {
  const k = useRef(0);
  return (
    <Pin h={240} className="bend" draw={(p, st) => {
      k.current = 1 - smooth(seg(p, 0.42, 0.62));
      st.querySelector<HTMLElement>(".bend-a")!.style.opacity = String(1 - seg(p, 0.36, 0.44));
      st.querySelector<HTMLElement>(".bend-b")!.style.opacity = String(seg(p, 0.6, 0.68));
    }}>
      <Draw draw={(c, w, h, t) => {
        const q = k.current, tw = Math.max(90, w / 11), th = tw * 0.58, f = (x: number, y: number) => [x + Math.sin(y / 70 + t / 700) * 34 * q + Math.sin(x / 50) * 22 * q, y + Math.cos(x / 85 + t / 900) * 36 * q + Math.sin((x + y) / 40) * 13 * q];
        for (let r = -1; r < h / (th / 2) + 2; r++) for (let i = -1; i < w / tw + 1; i++) {
          const x = i * tw + (r % 2 ? tw / 2 : 0), y = r * th / 2, g = 5, pts = [[x, y - th / 2 + g], [x + tw / 2 - g * 1.6, y], [x, y + th / 2 - g], [x - tw / 2 + g * 1.6, y]].map(([a, b]) => f(a, b));
          c.beginPath(); pts.forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath();
          const lit = Math.sin(i * 2.1 + r * 1.3 + t / 800) * 0.5 + 0.5; c.fillStyle = q > 0.02 ? `rgba(255,${90 - q * 20},78,${0.08 + lit * 0.16})` : `rgba(26,109,255,${0.18 + lit * 0.5})`; c.fill();
          c.strokeStyle = q > 0.02 ? "rgba(255,100,84,.75)" : "rgba(150,196,255,.8)"; c.lineWidth = 1.5; c.stroke();
        }
      }} />
      <p className="big bend-a">AI kept bending the floor.</p><p className="big bend-b">So I drew it in code.</p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell solid>
      <Open className="on-light" title={<>Touch a player.<br />Make a model.</>} hint="6labs tests games with AI players. Click to convert everyone." link={["Open the live site", "https://sixlabs-screen-library.vercel.app/6labs-fullview"]}><Floor /></Open>
      <Intro facts={[["Design and build", "Idea, art direction, front end"], ["2026", "A concept site, live to try"], ["Game studios", "Who it speaks to"], ["WebGL", "The floor on the live site"]]}>
        6labs makes AI models of human players, so a studio can see how a game lands before anyone plays it. Hard to explain. Easy to show: touch a person, and get their model.
      </Intro>
      <Wide pat="0 50%" film="/hero/sixlabs.mp4" />
      <Part title={<>First, people walked through <span className="tone">a logo.</span></>} text="The idea was always the same: a person goes in, a model comes out. Finding the picture for it took a while.">
        <Tries r="1672 / 941" items={[
          { n: "sixlabs/t-walk", name: "Walk through it", why: "Grey in, blue out. Pretty, but it says logo before it says player.", at: "50% 50%" },
          { n: "sixlabs/t-glass", name: "A glass machine", why: "Clearer. Still seven people, when the point is millions.", at: "50% 50%" },
          { n: "sixlabs/t-tiles", name: "One tile, one player", why: "There it is. A floor can go on for ever.", at: "50% 50%" },
          { n: "sixlabs/t-film", name: "Ask AI to film it", why: "Kling lit several tiles at once and changed the faces. Gemini ran out of time. Seedance came closest, but its models looked like photo negatives.", at: "50% 50%" },
          { n: "sixlabs/t-floor", name: "Build it in code", why: "Every tile exact, every player touchable. A light copy of it opens this page.", won: true, at: "50% 50%" },
        ]} />
      </Part>
      <Bend />
      <Part title={<>Thirty ways to draw <span className="tone">an AI.</span></>} text="Not a robot, not a ghost. The same person, made of something else. These eight were the first sheet. I went on to black glass, which was too dark, and white, which looked like plastic. Then I came back for the second one here: the blue hologram.">
        <Grid className="eight">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <figure key={i} className="pic half" data-rise style={{ "--s": 3, "--d": i % 4 } as CSSProperties}><div className={"pic-in" + (i === 2 ? " sl-won" : "")} style={{ aspectRatio: 1 }}><Img n={`sixlabs/look${i}`} alt={i === 2 ? "The blue hologram, the look that won" : ""} wide="(max-width: 760px) 46vw, 22vw" /></div></figure>)}</Grid>
        <Grid className="sl-looks"><Pic n="sixlabs/looks-human" s={6} r="1944 / 968" at="0 0" note={<><b>The humans</b> had twelve styles of their own. Stylised 3D won.</>} /><Pic n="sixlabs/looks-dark" s={6} r="1944 / 968" d={1} note={<><b>The copies</b> went dark for a while. It hid who was who.</>} /></Grid>
        <div className="won" data-rise>{["h5", "a5", "h12", "a12"].map((n) => <img key={n} src={`${S}${n}.webp`} alt={n[0] === "h" ? "A player" : "The same player as a model"} loading="lazy" />)}</div>
      </Part>
      <Part title={<>Then it met a <span className="tone">2019 Mac.</span></>} text="My PM opened it on an old MacBook and it crawled: 7 frames a second. A simpler version shipped, and I took it down the same day, because without the floor there was no point. So the floor went on a diet. Every blur, mask and blend on the page made Chrome redraw everything, so they went too.">
        <Race />
      </Part>
      <Proof items={[["60 fps", "steady, in Chrome on that same Mac, at full quality"], ["10×", "fewer triangles in every resting tile"], ["Half", "the memory it needs to draw"]]} />
      <Part side flip title={<>A rule book that <span className="tone">checks itself.</span></>} text={<>The live design guide shows all 91 parts of the site, using the real ones. 1,209 checks compare what it says with the code, so it cannot quietly go out of date.<a className="btn btn-ghost sl-go" href="https://sixlabs-screen-library.vercel.app/design-system" target="_blank" rel="noreferrer">Open the guide <Arrow /></a></>}>
        <Pic n="sixlabs/guide" full kind="site" r="2000 / 1255" />
      </Part>
      <Part title={<>Meet the players, <span className="tone">one by one.</span></>} text="Each has a face, a habit and a switch. Flip it and the person becomes the model.">
        <Grid>
          <Pic n="sixlabs/explorer" full s={8} kind="site" r="16 / 10" note={<><b>The explorer</b> Opens every menu. Walks the wrong way on purpose.</>} />
          <Pic n="sixlabs/m2" s={4} kind="phone" r="10 / 15.2" d={1} note={<><b>On a phone</b> One player fills the screen.</>} />
          <Pic n="sixlabs/words" pat="50% 50%" s={6} kind="site" r="16 / 10" note="The whole idea, in one paragraph." />
          <Pic n="sixlabs/versus" full s={6} kind="site" r="16 / 10" d={1} note="What a chat model knows, and what this one knows." />
        </Grid>
      </Part>
      <Wide n="sixlabs/end" r="2000 / 1240" note="The footer: people walk in, models walk out." />
      <End id="sixlabs" role="Concept, art direction, WebGL floor and front end, 2026." link={["Open the live site", "https://sixlabs-screen-library.vercel.app/6labs-fullview"]} />
    </Shell>
  );
}
