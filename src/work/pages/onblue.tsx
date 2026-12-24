// onBlue: stand inside the film ring and spin it.
import { useRef } from "react";
import { Shell } from "../Shell";
import { mix, seg, smooth, calm, useFrame, usePointer, Draw, Pin, Film, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Phones, Quote, List } from "../story";
import { TOUCH } from "../../phone";
import { theme } from "../../theme/theme";
import { Ugc } from "./onblue-ugc";
import { RingLab } from "../tries";

const FILMS = ["ferris-wheel-operator-midnight", "dragon-finally-naps", "pm-talking-pc", "hot-air-balloon-dawn", "comet-every-40-years", "pm-ai-drama-cat", "penguin-dad-polar-night", "clock-tower-keeper", "pm-price-counter", "frog-choir-night-concert", "pirate-captain-perfect-sailor", "aquarium-night-diver", "dj-last-set-4am", "pm-ai-micro-horror"];

function Ring() {
  const box = useRef<HTMLDivElement>(null), drum = useRef<HTMLDivElement>(null), ptr = usePointer(box);
  const s = useRef({ a: 0, v: 0.05, x: 0, held: false, look: 0 });
  useFrame(box, (t, dt) => {
    const o = s.current, p = ptr.current; if (o.look === Infinity) o.look = 0;   // back on screen: the films in sight start again
    if (p.down) { if (o.held) o.v = (p.x - o.x) * -0.055; o.held = true; o.x = p.x; }
    else { o.held = false; o.v += (0.05 - o.v) * 0.02; }
    o.a += o.v * (dt / 16);
    drum.current!.style.transform = `translateZ(calc(var(--r) * 0.72)) rotateX(${(p.ny * -2.5).toFixed(2)}deg) rotateY(${o.a}deg)`;
    // nothing should run fourteen films at once: only the ones in sight play
    if (!calm() && t > o.look && box.current!.getBoundingClientRect().bottom > 0) { o.look = t + 250; drum.current!.querySelectorAll("video").forEach((v, i) => { const d = (((i * 25.714 + o.a) % 360) + 540) % 360 - 180; if (Math.abs(d) < (TOUCH ? 34 : 62)) v.play().catch(() => {}); else v.pause(); }); }
  }, () => { s.current.look = Infinity; drum.current?.querySelectorAll("video").forEach((v) => v.pause()); });
  return (
    <div className="ring-room fill" ref={box}>
      <div className="ring-drum" ref={drum}>
        {FILMS.map((f, i) => <div key={f} className="ring-card" style={{ ["--i" as string]: i }}><Film src={`/shots/onblue/${f}.mp4`} led /></div>)}
      </div>
    </div>
  );
}

let flood = 0.012;   // how far the green has spread
export default function Page() {
  return (
    <Shell>
      <Open title={<>Step inside the <span className="tone">ring.</span></>} hint="The website for onBlue, UGC marketing that runs itself. Drag to spin it." link={["Visit onblue.ai", "https://onblue.ai"]}><Ring /></Open>
      <Intro facts={[["Lead designer", "Website, brand and product"], ["2026", "Live"], ["Brands", "Who it has to convince"], ["One accent", "Green, and only where it counts"]]}>
        onBlue is UGC marketing that runs itself. It makes the videos, creators post them, and the views come in. I designed the site that sells it and the product behind the sign in. That part is private, so here is the site.
      </Intro>
      <Ugc />
      <Part title={<>The videos <span className="tone">do the selling.</span></>} text="No stock photos and no promises. The first thing you see is the work, turning in a ring.">
        <Grid>
          <Pic n="onblue/home" pat="50% 50%" kind="site" r="16 / 9.4" />
          <Pic n="onblue/learn2" full s={6} kind="site" r="1640 / 850" note={<><b>It learns your brand</b> One step, one phone, one sentence.</>} />
          <Pic n="onblue/post2" full s={6} kind="site" r="1640 / 850" d={1} note={<><b>Creators post</b> The same phone, now full of channels.</>} />
          <Pic n="onblue/wall" pat="50% 50%" kind="site" r="2000 / 900" note={<><b>Every style</b> The wall moves, so nobody has to scroll it.</>} />
        </Grid>
      </Part>
      <Part title={<>The ring got calmer by <span className="tone">growing.</span></>} text="It started as a strip near the bottom of the page. As the opening scene it was too loud. Shrinking it looked worse. Adding films pushed them further away, so each one got smaller and the headline could breathe.">
        <RingLab films={[...FILMS, "storm-chaser-night-drive", "pm-2000s-real-time", "pm-evolution-counter", "pm-what-if-3d", "pm-then-vs-now", "pm-lab-prank", "pm-ai-drama-fruit", "pm-when-meme", "pm-ai-drama-photoreal"]} />
      </Part>
      <Pin h={190} className="flood" draw={(p, st) => {
        const q = (c: string) => st.querySelector<HTMLElement>(c)!; flood = mix(0.012, 1, smooth(seg(p, 0.12, 0.52)));
        q(".flood-a").style.opacity = String(1 - seg(p, 0.2, 0.34));
        q(".flood-b").style.opacity = String(seg(p, 0.4, 0.5));
      }}>
        <Draw only={() => flood.toFixed(4) + theme().accent} draw={(c, w, h) => { c.fillStyle = theme().accent; c.beginPath(); c.arc(w / 2, h / 2, flood * 1.2 * Math.max(w, h), 0, 7); c.fill(); }} />
        <p className="big flood-a">One colour.</p>
        <p className="big flood-b">So you know where to press.</p>
      </Pin>
      <Quote who="Rosen Sharma, CEO, BlueStacks">“The onBlue website is the best design I have seen in the past <span className="tone">15 years</span> of BlueStacks. It's exceptional work.”</Quote>
      <Part side title={<>Say it <span className="tone">out loud.</span></>} text="Every visitor is already comparing you with something. So the page does it for them: an agency, doing it yourself, a marketplace, an AI tool. One table, four tabs.">
        <Pic n="onblue/compare" full kind="site" r="16 / 10" /></Part>
      <Part title={<>What I took <span className="tone">out.</span></>}>
        <List items={[["Blue.", "The brand was born blue, with a serif in the headline. One green on black and white did the same job, and people could find the button."], ["A guess at your views.", "Nobody can promise a number. So the design stopped hinting at one."], ["Reflections.", "They looked lovely under every film. Without them the ring went from 50 frames a second to 130."]]} />
      </Part>
      <Part title={<>Built for the <span className="tone">thumb.</span></>} text="Every section has its own phone layout. The ring still turns, the table still compares, and the button is always one thumb away."><Phones n={["onblue/m1", "onblue/m2", "onblue/m3"]} alt="onBlue on a phone" /></Part>
      <End id="onblue" role="Website, brand and the whole signed-in product, 2026." link={["Visit onblue.ai", "https://onblue.ai"]} />
    </Shell>
  );
}
