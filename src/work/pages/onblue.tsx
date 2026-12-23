// onBlue: stand inside the film ring and spin it.
import { useRef } from "react";
import { Shell } from "../Shell";
import { Dots, Draw, End, Film, Open, Pin, Say, calm, mix, seg, smooth, useFrame, usePointer } from "../kit";
import { TOUCH } from "../../phone";
import { theme } from "../../theme/theme";
import { Ugc } from "./onblue-ugc";

const FILMS = ["ferris-wheel-operator-midnight", "dragon-finally-naps", "pm-talking-pc", "hot-air-balloon-dawn", "comet-every-40-years", "pm-ai-drama-cat", "penguin-dad-polar-night", "clock-tower-keeper", "pm-price-counter", "frog-choir-night-concert", "pirate-captain-perfect-sailor", "aquarium-night-diver", "dj-last-set-4am", "pm-ai-micro-horror"];

function Ring() {
  const box = useRef<HTMLDivElement>(null), drum = useRef<HTMLDivElement>(null), ptr = usePointer(box);
  const s = useRef({ a: 0, v: 0.05, x: 0, held: false, look: 0 });
  useFrame(box, (t, dt) => {
    const o = s.current, p = ptr.current;
    if (p.down) { if (o.held) o.v = (p.x - o.x) * -0.055; o.held = true; o.x = p.x; }
    else { o.held = false; o.v += (0.05 - o.v) * 0.02; }
    o.a += o.v * (dt / 16);
    drum.current!.style.transform = `translateZ(calc(var(--r) * 0.72)) rotateX(${(p.ny * -2.5).toFixed(2)}deg) rotateY(${o.a}deg)`;
    // nothing should run fourteen films at once: only the ones in sight play
    if (!calm() && t > o.look && box.current!.getBoundingClientRect().bottom > 0) { o.look = t + 250; drum.current!.querySelectorAll("video").forEach((v, i) => { const d = (((i * 25.714 + o.a) % 360) + 540) % 360 - 180; if (Math.abs(d) < (TOUCH ? 34 : 62)) v.play().catch(() => {}); else v.pause(); }); }
  });
  return (
    <div className="ring-room fill" ref={box}>
      <div className="ring-drum" ref={drum}>
        {FILMS.map((f, i) => <div key={f} className="ring-card" style={{ ["--i" as string]: i }}><Film src={`/shots/onblue/${f}.mp4`} led /></div>)}
      </div>
    </div>
  );
}

// the halftone keyword, alive: dots swell where the pointer is
const TONE = `
uniform vec2 size, p; uniform float d, t, g, on; out vec3 col; out float r;
void main() {
  float near = on * clamp(1.0 - distance(a.xy, p) / 280.0, 0.0, 1.0);
  r = g * (0.2 + (0.5 + 0.5 * sin(a.x / 90.0 + a.y / 60.0 - t / 700.0)) * 0.16 + near * 0.32) * d;
  col = mix(vec3(0.949, 0.949, 0.925), vec3(0.776, 0.957, 0.196), min(1.0, near * 3.0));
  gl_Position = vec4(a.x / size.x * 2.0 - 1.0, 1.0 - a.y / size.y * 2.0, 0.0, 1.0); gl_PointSize = r * 2.0 + 2.0;
}`;
const ROUND = `in vec3 col; in float r; void main() { float k = clamp(r + 0.5 - length(gl_PointCoord - 0.5) * (r * 2.0 + 2.0), 0.0, 1.0); o = vec4(col * k, k); }`;
function Halftone() {
  const box = useRef<HTMLElement>(null), ptr = usePointer(box, true), g = useRef(8);
  return (
    <section className="tone-play" ref={box} aria-label="millions">
      <Dots vert={TONE} frag={ROUND} make={(cloud, w, h) => {
        const o = document.createElement("canvas"), W = Math.floor(w), H = Math.floor(h); o.width = W; o.height = H;
        const x = o.getContext("2d", { willReadFrequently: true })!;
        x.font = `600 100px "Geist Variable", sans-serif`; const fs = 100 * (W * 0.9) / x.measureText("millions").width;
        x.font = `600 ${fs}px "Geist Variable", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("millions", W / 2, H / 2);
        const im = x.getImageData(0, 0, W, H).data, s = Math.max(6, W / 170), d: number[] = []; g.current = s;
        for (let y = 0, r = 0; y < H; y += s * 0.86, r++) for (let q = (r % 2) * s / 2; q < W; q += s) if (im[(Math.floor(y) * W + Math.floor(q)) * 4 + 3] > 120) d.push(q, y, 0, 0, 0, 0, 0, 0);
        cloud.data(new Float32Array(d));
      }} each={() => ({ p: [ptr.current.x, ptr.current.y], on: ptr.current.inside ? 1 : 0, g: g.current })} />
    </section>
  );
}

let flood = 0;   // how far the one colour has spread; drawn, because an element that big would fill the graphics memory
export default function Page() {
  return (
    <Shell>
      <Open title={<>Step inside the <span className="tone">ring.</span></>} hint="Drag to spin it."><Ring /></Open>
      <Ugc />
      <Say imgs={FILMS.map((f) => `/shots/onblue/${f}.jpg`)} r="9 / 16">{"A site that sells UGC videos should *feel* *like* *one.*"}</Say>
      <Pin h={320} className="flood" draw={(p, st) => {
        const q = (c: string) => st.querySelector<HTMLElement>(c)!; flood = mix(0.012, 1, smooth(seg(p, 0.12, 0.52)));
        q(".flood-a").style.opacity = String(1 - seg(p, 0.2, 0.34));
        q(".flood-b").style.opacity = String(seg(p, 0.4, 0.5));
      }}>
        <Draw draw={(c, w, h) => { c.fillStyle = theme().accent; c.beginPath(); c.arc(w / 2, h / 2, flood * 1.2 * Math.max(w, h), 0, 7); c.fill(); }} />
        <p className="big flood-a">One colour.</p>
        <p className="big flood-b">Used like a match.</p>
      </Pin>
      <Halftone />
      <Say film="/hero/onblue.mp4">{"“The *best* *design* I have seen in 15 years.” Rosen\u00a0Sharma,\u00a0CEO"}</Say>
      <End id="onblue" role="Website, brand and the whole signed-in product, 2026." link={["Visit onblue.ai", "https://onblue.ai"]} />
    </Shell>
  );
}
