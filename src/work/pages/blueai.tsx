// BlueAI: the designer, live, in type. The pointer is a lens back to the photo.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PHONE } from "../../phone";
import { Arrow, Go } from "../../router";
import { Shell } from "../Shell";
import { seg, smooth, usePointer, Dots, Pin, Open, End } from "../kit";
import { Tries, Score } from "../tries";
import { Intro, Part, Pic, Grid, Img, Phones, List, Proof, Row } from "../story";
import "../../styles/pages/blueai.css";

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

/** The mistake and the fix, drawn small: black cards on a light page, then one long night. */
function Night() {
  const box = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.45 }); io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="pic night-fig" data-rise style={{ "--s": 4 } as CSSProperties}>
      <div className={"night-in" + (on ? " is-night" : "")} ref={box} role="img" aria-label="A light page with three black cards on it. Then its lower half turns dark in one piece.">
        {["n1", "n2", "n3", "n4", "n5", "n6", "card c1", "card c2", "card c3"].map((c) => <span key={c} className={c} />)}
        <span className="dusk"><span /><span /><span /><span /></span>
      </div>
      <figcaption><b>The fix</b> Lone black cards out, one night in.</figcaption>
    </figure>
  );
}

const M = PHONE ? "-m" : "";   // a phone gets the phone screens
const DAYS: [string, string, string][] = [
  ["day-empty", "Nothing yet", "Says so, calmly."],
  ["day-load", "Still loading", "The rest of the page is already there."],
  ["day-error", "It broke", "One part fails, not the whole page."],
  ["day-held", "Money on hold", "What is happening, and what you can still do."],
];

export default function Page() {
  return (
    <Shell>
      <Open title={<>There is a person<br />behind the <span className="tone">machine.</span></>} hint="BlueAI, a site where you own an AI agent. Move over the type to find him." link={["Visit bluestacks.ai", "https://bluestacks.ai"]}><Ascii /></Open>
      <Intro facts={[["Lead designer", "The website, signed out and signed in"], ["Live since December", "2026, in the site's real code"], ["Anyone with a PC", "Not developers"], ["One new idea", "Own an AI that earns"]]}>
        BlueAI lets you own an AI agent, give it skills, and get paid when it works. My job was to make something that new feel normal, from the first look to the first cash out. The member in these screens is made up, and so is the money.
      </Intro>
      <Part title={<>One sentence, <span className="tone">five faces.</span></>} text="The idea hardly changed. What it should look like took five tries.">
        <Tries items={[
          { n: "blueai/t-dark", name: "Two hands in the dark", why: "Beautiful, and a little scary. This was onBlue Dark, where this look was born." },
          { n: "blueai/t-robot", name: "A friendly robot", why: "Drawn in letters, and waving. Charming, but it was not doing any work." },
          { n: "blueai/t-light", name: "The same hands, lights on", why: "Easier to trust, but still very quiet." },
          { n: "blueai/t-blue", name: "A working arm", why: "Letters again, but now a machine that does something. Right idea, quiet colour." },
          { n: "blueai/home", name: "Live: the arm, and one green", why: "Colour on the words that matter. One plain sentence, one button.", won: true },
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
      <Part title={<>Then turn off <span className="tone">the lights.</span></>} text="Halfway down, the page goes from day to night. I got this wrong first. I dropped black cards onto the light page, and they looked odd. I had compared my page with the old one, never with onBlue, the site it had to match. So I rebuilt the whole lower half as one night.">
        <Grid><Night /><Pic n="blueai/companies" full s={8} kind="site" r="16 / 10" d={1} note={<><b>Live</b> The page turns dark here, and stays dark to the end.</>} /></Grid>
      </Part>
      <Part title={<>The parts nobody <span className="tone">notices.</span></>}>
        <List items={[["Thirty times lighter.", "Seven new 3D machines arrived at 99 MB. I got them down to 3.3. Drawn in letters, you cannot tell."], ["The swap you never see.", "The next machine is made ready out of sight, and changes places behind a band of letters."], ["A headline that knows its column.", "On wide screens the type outgrew its space and broke into four lines. Now the column sets the size."]]} />
      </Part>
      <Part title={<>Behind the <span className="tone">sign in.</span></>} text="A homepage makes a promise. These screens have to keep it. I redesigned them without adding or removing a thing.">
        <Tries r={PHONE ? "39 / 65" : undefined} items={[
          { n: "blueai/in-pick" + M, name: "Pick a job", why: "Each one is a card with a goal and one button." },
          { n: "blueai/in-wait" + M, name: "Then wait, calmly", why: "Applying is a moment, so it gets the one dark card. Stars burst once, then it is quiet." },
          { n: "blueai/in-dash" + M, name: "See how it is going", why: "Money first, then progress. Refresh used to wipe the page. Now everything stays put." },
          { n: "blueai/in-cash" + M, name: "Cash out", why: "Been here before? Your details are already filled in.", won: true },
        ]} />
      </Part>
      <Part className="days" title={<>I drew the <span className="tone">bad days</span> too.</>} text="Most designs only show the day everything works. So I built a board with twelve signed-in screens: empty, loading, broken, full. I checked each one at four sizes before it shipped.">
        <Row w="calc((var(--cols) - 3 * var(--gap)) / 4)">{DAYS.map(([n, h, t]) => <figure key={n} className="try-card"><div className="day-pic"><Img n={"blueai/" + n} alt={h} wide="(max-width: 760px) 72vw, 24vw" /></div><figcaption><b>{h}</b><p>{t}</p></figcaption></figure>)}</Row>
      </Part>
      <Part title={<>On a phone, the arm becomes <span className="tone">a face.</span></>} text="A tall screen has no room for an arm. So the same letters look back at you instead."><Phones n={["blueai/m1", "blueai/m2", "blueai/m-dash"]} alt="BlueAI on a phone" /></Part>
      <Part title={<>Then a second door: <span className="tone">Studio.</span></>} text="BlueAI Studio makes videos for your channel, and asks you before anything goes up. A colleague built the first version. I made it clearer, and my design was merged the same day.">
        <Grid>
          <Pic n={PHONE ? "blueai/studio-m" : "blueai/studio"} full s={6} kind="site" r={PHONE ? "1000 / 1080" : "16 / 10"} note={<><b>Press it and see</b> Tap Post it, and the video lands on your channel.</>} />
          <Pic n="blueai/studio-yours" full s={6} kind="site" r="16 / 10" d={1} note={<><b>Promises you can see</b> Three lines of text became three little scenes.</>} />
        </Grid>
      </Part>
      <Part title={<>I did not hand it over. <span className="tone">I shipped it.</span></>} text="No file of drawings for somebody else to build. I made the redesign in the real code of the site, with Claude Code. It went through the same checks as every other change, and was merged on 11 December 2026." />
      <Proof items={[["42", "files changed, in one go"], ["1,334", "code checks passed with my design in place"], ["259", "browser tests of the whole site, all passed"]]} />
      <Part title={<>The site is the door. <span className="tone">The app is the room.</span></>} text={<>The agent itself lives in a desktop app. That is its own story.<Go to="/work/blueai-app" className="btn btn-ghost go-on">See the BlueAI app <Arrow /></Go></>} />
      <End id="blueai" role="Redesign of the homepage, application, dashboard, cash out and Studio, 2026." link={["Visit bluestacks.ai", "https://bluestacks.ai"]} more={["See Studio", "https://bluestacks.ai/studio"]} />
    </Shell>
  );
}
