// BlueAI: the designer, live, in type. The pointer is a lens back to the photo.
import { useRef } from "react";
import { PHONE } from "../../phone";
import { Shell } from "../Shell";
import { seg, smooth, usePointer, Dots, Pin, Open, End } from "../kit";
import { Tries, Score } from "../tries";
import { Intro, Part, Pic, Grid, Phones, List } from "../story";

// every sign is one point: the picture of all the signs goes to the graphics chip once, and the
// chip picks, colours and moves them. a: column, row, brightness. b: colour of the photo there.
const RAMP = " .:-=+*o#%@", HOT = "01<>/{}", SIGNS = RAMP + HOT, CELL = 48;
const VERT = `
uniform vec2 size, p, zero; uniform float d, t, on, cw, R; out vec3 col; flat out float glyph; out float show;
void main() {
  vec2 at = zero + a.xy * vec2(cw, cw * 1.5); float far = on > 0.5 ? distance(at, p) : 9999.0;
  float push = clamp(1.0 - (far - R) / 110.0, 0.0, 1.0), k = clamp(pow(a.z, 0.7) + 0.09 * sin(a.x / 5.0 + a.y / 7.0 - t / 420.0), 0.0, 1.0) * 10.0;
  glyph = push > 0.0 ? 11.0 + mod(a.x + a.y + floor(t / 90.0), 7.0) : max(1.0, floor(k + 0.5));
  col = push > 0.0 ? vec3(0.776, 0.957, 0.196) : b.rgb * 0.55 + vec3(0.412, 0.412, 0.392); show = far < R ? 0.0 : 1.0;
  vec2 q = at + (far < 9000.0 ? (at - p) / max(far, 1.0) * push * 16.0 : vec2(0.0)) + cw * 0.75;
  gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, 0.0, 1.0); gl_PointSize = cw * 1.5 * d;
}`;
const FRAG = `uniform sampler2D signs; in vec3 col; flat in float glyph; in float show; void main() { if (show < 0.5) discard; float k = texture(signs, vec2((glyph + gl_PointCoord.x) / ${SIGNS.length}.0, gl_PointCoord.y)).a; o = vec4(col * k, k); }`;

function Ascii() {
  const box = useRef<HTMLDivElement>(null), lens = useRef<HTMLDivElement>(null), ptr = usePointer(box, true);
  const fit = (w: number, h: number) => { const ih = h * 0.96, iw = ih * 0.8; return { cw: w < 700 ? 8 : 10, ih, iw, x0: w < 700 ? (w - iw) / 2 : w * 0.6 - iw * 0.35, y0: h - ih, R: Math.min(w, h) * 0.19 }; };
  return (
    <div className="fill" ref={box}>
      <Dots src="/img/me-real.webp" vert={VERT} frag={FRAG} make={(cloud, w, h, d, im) => {
        const { cw, iw, ih } = fit(w, h), cols = Math.ceil(iw / cw), rows = Math.ceil(ih / (cw * 1.5)), out: number[] = [];
        const q = document.createElement("canvas"); q.width = cols; q.height = rows;
        const x = q.getContext("2d", { willReadFrequently: true })!; x.drawImage(im!, 0, 0, cols, rows); const px = x.getImageData(0, 0, cols, rows).data;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = (r * cols + c) * 4; if (px[i + 3] < 70) continue; const [A, B, C] = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]; out.push(c, r, A * 0.3 + B * 0.59 + C * 0.11, 0, A, B, C, 0); }
        cloud.data(new Float32Array(out));
        // the signs at the size they are shown, each in a square cell, set from its left edge as text would be
        const s = Math.min(CELL, Math.round(cw * 1.5 * d)), n = document.createElement("canvas"); n.width = s * SIGNS.length; n.height = s;
        const g = n.getContext("2d")!; g.font = `600 ${s * 0.95}px "Geist Mono Variable", monospace`; g.textBaseline = "top"; g.fillStyle = "#fff"; [...SIGNS].forEach((v, k) => g.fillText(v, k * s, 0));
        cloud.picture(n);
        const e = lens.current!, photo = e.firstElementChild as HTMLElement; photo.style.width = `${iw}px`; photo.style.height = `${ih}px`;
      }} each={(w, h) => {
        const { cw, x0, y0, R } = fit(w, h), p = ptr.current, e = lens.current!, photo = e.firstElementChild as HTMLElement;
        // the round window back to the photo
        e.style.visibility = p.inside ? "visible" : "hidden"; e.style.width = e.style.height = `${R * 2}px`;
        e.style.transform = `translate3d(${p.x - R}px,${p.y - R}px,0)`; photo.style.transform = `translate3d(${x0 - p.x + R - 2}px,${y0 - p.y + R - 2}px,0)`;
        return { p: [p.x, p.y], zero: [x0, y0], on: p.inside ? 1 : 0, cw, R };
      }} />
      <div className="lens" ref={lens}><img src="/img/me-real.webp" alt="" /></div>
    </div>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open title={<>There is a person<br />behind the <span className="tone">machine.</span></>} hint="BlueAI, a site where you own an AI agent. Move over the type to find him." link={["Visit bluestacks.ai", "https://bluestacks.ai"]}><Ascii /></Open>
      <Intro facts={[["Lead designer", "Homepage, sign up, dashboard, cash out"], ["2026", "Live"], ["Everyday people", "Not developers"], ["One new idea", "Own an AI that earns"]]}>
        BlueAI lets you own an AI agent, give it skills, and get paid when it works. My job was to make something that new feel normal in ten seconds. The app is behind a sign in, so this is the public side.
      </Intro>
      <Part title={<>One sentence, <span className="tone">five faces.</span></>} text="The idea hardly changed. What it should look like took five tries.">
        <Tries items={[
          { n: "blueai/t-dark", name: "Two hands in the dark", why: "Beautiful, and a little scary. This was onBlue Dark, where the idea was born." },
          { n: "blueai/t-robot", name: "A friendly robot", why: "Drawn in letters, and waving. Charming, but it was not doing any work." },
          { n: "blueai/t-light", name: "The same hands, lights on", why: "Easier to trust, but still very quiet." },
          { n: "blueai/t-blue", name: "A working arm", why: "Letters again, but now a machine that does something. Right idea, quiet colour." },
          { n: "blueai/home", name: "Live: the arm, in green", why: "One green, one plain sentence, one button.", won: true },
        ]} />
      </Part>
      <Part title={<>From night <span className="tone">to day.</span></>} text="Turn the blinds: the page it came from, and the page that is live." />
      <Pin h={PHONE ? 190 : 260} className="blinds" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".blind").forEach((b, i) => { b.style.transform = `rotateY(${smooth(seg(p, 0.12 + i * 0.045, 0.42 + i * 0.045)) * 180}deg)`; });
        st.querySelector<HTMLElement>(".blinds-in")!.style.transform = `rotateX(${10 - p * 10}deg) scale(${0.82 + p * 0.18})`;
      }}>
        <div className="blinds-in">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="blind">
              <i style={{ backgroundImage: "url(/hero/blueai.jpg)", backgroundPosition: `${(i / 9) * 100}% 0` }} />
              <i style={{ backgroundImage: "url(/hero/bluestacksai.jpg)", backgroundPosition: `${(i / 9) * 100}% 0` }} />
            </div>
          ))}
        </div>
      </Pin>
      <Part title={<>First, make it <span className="tone">believable.</span></>} text="The page stays calm, and explains one thing at a time.">
        <Grid>
          <Pic film="/hero/bluestacksai.mp4" full kind="site" r="16 / 10" note={<><b>The first screen</b> A robot arm made of letters. It reaches for you.</>} />
          <Pic n="blueai/economy" full s={6} kind="site" r="16 / 10" note={<><b>What it is</b> Two kinds of worker: software and machines.</>} />
          <Pic n="blueai/how" full s={6} kind="site" r="16 / 10" d={1} note={<><b>How it works</b> Choose, make it yours, get paid.</>} />
        </Grid>
      </Part>
      <Part title={<>The old site won. <span className="tone">At first.</span></>} text="I put the old and new design side by side, sixteen screens, in front of AI reviewers who did not know which was which. They preferred the old one. I kept the look, fixed how it was carried out, told them which parts were final, and asked again.">
        <Score rows={[["First round", 4], ["After the rework", 12]]} />
      </Part>
      <Part title={<>The parts nobody <span className="tone">notices.</span></>}>
        <List items={[["Thirty times lighter.", "Seven 3D machines weighed 99 MB. Now 3.3, and they look the same."], ["The swap you never see.", "The next machine is made ready out of sight, and changes places behind a band of letters."], ["A headline that knows its column.", "On wide screens the type outgrew its space and broke into four lines. Now the column sets the size."]]} />
      </Part>
      <Part side title={<>Then turn off <span className="tone">the lights.</span></>} text="Halfway down, the page goes from day to night. Light for understanding it, dark for wanting it.">
        <Pic n="blueai/companies" full kind="site" r="16 / 10" /></Part>
      <Part title={<>On a phone, the arm becomes <span className="tone">a face.</span></>} text="A tall screen has no room for an arm. So the same letters look back at you instead."><Phones n={["blueai/m1", "blueai/m2", "blueai/m3"]} alt="BlueAI on a phone" /></Part>
      <End id="blueai" role="Redesign of the homepage, application, dashboard and cash out, 2026." link={["Visit bluestacks.ai", "https://bluestacks.ai"]} />
    </Shell>
  );
}
