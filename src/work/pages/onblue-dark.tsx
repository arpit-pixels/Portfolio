// onBlue Dark: two hands in particles. Scroll closes the gap; the pointer
// scatters them; at the touch, a spark.
import { useRef } from "react";
import "../../styles/pages/onblue-dark.css";
import { Shell } from "../Shell";
import { clamp, mix, seg, smooth, usePointer, Dots, Pin, End, Leave, type Out } from "../kit";
import { Intro, Part, Pic, Grid, Wide, Compare, Quote } from "../story";
import { Arrow, Go } from "../../router";
import { Names } from "./onblue-dark-parts";

// a: place, brightness, which hand. b.x: a number of its own. The last 70 points are the spark.
const VERT = `
uniform vec2 size, p; uniform float d, t, on, gap, sz, touch, cy; out vec4 col;
vec2 one(vec2 v) { return v / max(length(v), 0.001); }
void main() {
  vec2 q; float r, k = b.x, mid = size.x * 0.5;
  if (a.w > 1.5) {
    float ang = k * 2.4, f = fract(t / 1500.0 + k * 0.137);
    q = vec2(mid, cy) + vec2(cos(ang), sin(ang)) * f * size.x * 0.24 + 1.5; r = 3.0; col = vec4(0.776, 0.957, 0.196, (1.0 - f) * touch);
  } else {
    float come = smoothstep(0.0, 1.0, t / 1600.0 - k * 0.6);
    q = vec2(mid + a.x * sz + (a.w > 0.5 ? -gap : gap) + sin(t / 900.0 + k * 40.0) * 2.0, cy + a.y * sz + cos(t / 1100.0 + k * 30.0) * 2.0 + (1.0 - come) * (k - 0.5) * size.y);
    float far = distance(q, p); if (on > 0.5 && far < 130.0) q += one(q - p) * pow(1.0 - far / 130.0, 2.0) * 90.0;
    float glow = touch * clamp(1.0 - distance(q, vec2(mid, cy)) / (size.x * 0.32), 0.0, 1.0);
    col = glow > 0.05 ? vec4(mix(vec3(0.902, 0.922, 0.98), vec3(0.776, 0.957, 0.196), glow), min(1.0, a.z * come + glow * 0.4)) : vec4(0.91, 0.929, 0.988, min(1.0, 0.3 + a.z * 1.1) * come);
    r = 1.0 + a.z * 1.5 + glow * 1.6; q += r * 0.5;
  }
  gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, 0.0, 1.0); gl_PointSize = r * d + 1.0; dotSize = r * d;
}`.replace("out vec4 col;", "out vec4 col; out float dotSize;");
// square grains with soft edges, so they drift smoothly instead of jumping from pixel to pixel
const FRAG = `in vec4 col; in float dotSize; void main() { vec2 e = clamp(dotSize * 0.5 + 0.5 - abs(gl_PointCoord - 0.5) * (dotSize + 1.0), 0.0, 1.0); float k = col.a * e.x * e.y; o = vec4(col.rgb * k, k); }`;

const LIVE: Out = ["See it live", "https://blueai-screen-library.vercel.app/experiments/onblue-dark-v1/index.html"];
function Hands() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box), prog = useRef(0);
  return (
    <Pin h={230} draw={(p, s) => {
      prog.current = p;
      const a = s.querySelector<HTMLElement>(".hands-a")!, left = 1 - seg(p, 0.12, 0.3); a.style.opacity = String(left); a.style.visibility = left ? "" : "hidden";
      s.querySelector<HTMLElement>(".hands-b")!.style.opacity = String(seg(p, 0.72, 0.86));
    }}>
      <div className="fill" ref={box}>
        <Dots src="/shots/onblue-dark/hands.webp" vert={VERT} frag={FRAG} make={(cloud, _w, _h, _d, im) => {
          const q = document.createElement("canvas"), W = 560, H = Math.round(W * im!.naturalHeight / im!.naturalWidth), out: number[] = []; q.width = W; q.height = H;
          const x = q.getContext("2d", { willReadFrequently: true })!; x.drawImage(im!, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data;
          const bg = d[(6 * W + 6) * 4 + 1] / 255;   // the picture is dark hands on a pale ground: read it inverted
          for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const b = clamp((bg - 0.1 - d[(y * W + i) * 4 + 1] / 255) * 2.1); if (b > 0.12 && Math.random() < 0.35 + b) out.push(i / W - 0.5, y / W - H / W / 2, b, i < W * 0.495 ? 1 : 0, Math.random(), 0, 0, 0); }
          for (let i = 0; i < 70; i++) out.push(0, 0, 0, 2, i, 0, 0, 0);
          cloud.data(new Float32Array(out));
        }} each={(w, h) => {
          const p = ptr.current;
          return { p: [p.x, p.y], on: p.inside ? 1 : 0, gap: mix(0.24, -0.004, smooth(seg(prog.current, 0.05, 0.7))) * w, sz: Math.max(w * 1.05, h * 1.2), touch: seg(prog.current, 0.66, 0.74), cy: h * 0.46 };
        }} />
      </div>
      <div className="open-copy hands-a"><h1>Close the <span className="tone">gap.</span></h1><p>onBlue Dark, a concept for a site where people hire AI workers. Scroll slowly.</p><Leave link={LIVE} /></div>
      <p className="big hands-b">Work, for both of us.</p>
    </Pin>
  );
}

const JOBS = ["growth-agent", "robotaxi", "creator-agent", "warehouse-robot", "research-agent", "cleaning-robot", "test-agent", "delivery-drone"];
export default function Page() {
  return (
    <Shell>
      <Hands />
      <Intro facts={[["Concept", "Idea, art direction and build"], ["2026", "Before the volt green site"], ["Eight workers", "Drawn as one set"], ["Particles", "Drawn live, and they move when you do"]]}>
        The first, dark version of the onBlue site: a night world where people and AI workers meet halfway. The site opens on two hands made of nothing but points of light.
      </Intro>
      <Wide film="/hero/blueai.mp4" />
      <Part title={<>Many workers, <span className="tone">one family.</span></>} text="A robotaxi and a research tool have nothing in common. The same blue light, the same clean shapes and the same angle make them a team." />
      <Pin h={420} className="rail" draw={(p, st) => {
        const r = st.querySelector<HTMLElement>(".rail-row")!;
        r.style.transform = `translate3d(${-p * (r.scrollWidth - window.innerWidth)}px,0,0)`;
        const x = p * (r.scrollWidth - window.innerWidth);   // where each one is, worked out rather than measured after every write
        r.querySelectorAll<HTMLElement>("figure").forEach((f) => { const k = (f.offsetLeft - x + f.offsetWidth / 2) / window.innerWidth - 0.5; f.style.transform = `perspective(1200px) rotateY(${clamp(k, -1, 1) * -38}deg) scale(${1 - Math.min(0.2, Math.abs(k) * 0.22)})`; });
      }}>
        <div className="rail-row"><p className="big">Some have hands.<br />Some have code.</p>{JOBS.map((j) => <figure key={j}><img src={`/${j === "creator-agent" ? "c" : "shots"}/onblue-dark/${j}.webp`} alt={j.replace("-", " ")} /></figure>)}</div>
      </Pin>
      <Names />
      <Part title={<>Light is not a <span className="tone">negative.</span></>} text="Turning the colours around is not enough. On black, a card stands out by being lighter. On white, it has to be raised. Drag the line.">
        <Compare a="onblue-dark/dark" b="onblue-dark/light" says={["Dark", "Light"]} r="16 / 10" />
      </Part>
      <Part title={<>Some workers need <span className="tone">two outfits.</span></>} text="A dark screen on a white page is a black slab. So six of the nine pictures were redrawn for daylight, in the same pose, from the same camera. The other three already worked.">
        <Grid>{["physical-ai", "growth-agent", "delivery-drone"].map((n) => <div key={n} className="span4"><Compare a={`onblue-dark/${n}-d`} b={`onblue-dark/${n}-l`} says={["Dark", "Light"]} r="1000 / 1339" /></div>)}</Grid>
      </Part>
      <Part title={<>One spark, <span className="tone">painted by hand.</span></>} text="Where the fingers nearly touch, the light splits into colour. On white that is surprisingly hard, so I drew every colour on purpose." />
      <Part side title={<>The idea <span className="tone">lives on.</span></>} text={<>Open bluestacks.ai today and the first thing you read is this headline: the work economy for digital and physical AI. <Go className="btn btn-ghost go-on" to="/work/blueai">See what it became <Arrow to="next" /></Go></>}>
        <Pic n="blueai/home" full kind="site" r="16 / 10" /></Part>
      <Quote who="Rosen Sharma, CEO, BlueStacks, about onBlue Dark, now the BlueAI website">“The onBlue website is the best design I have seen in the past <span className="tone">15 years</span> of BlueStacks. It's exceptional work.”</Quote>
      <End id="onblue-dark" role="Concept, art direction and build, 2026." link={LIVE} more={["Visit bluestacks.ai", "https://bluestacks.ai"]} />
    </Shell>
  );
}
