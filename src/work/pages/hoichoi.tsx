// Hoichoi: a detective case. Search the dark with a torch, find the clues,
// open the door.
import { PHONE } from "../../phone";
import { useRef, useState } from "react";
import { Shell } from "../Shell";
import { mix, seg, smooth, useFrame, usePointer, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Wide, Compare, List } from "../story";

const CLUES: [string, number, number][] = [["“I paid. It still says subscribe.”", 17, 30], ["Loved: 4.2 stars, 238K ratings", 71, 22], ["Best price ₹83 a month. Nobody finds it.", 63, 66]];
function Dark() {
  const box = useRef<HTMLDivElement>(null), lamp = useRef<HTMLDivElement>(null), ptr = usePointer(box), s = useRef({ x: 0, y: 0 });
  const [found, setFound] = useState<number[]>([]);
  useFrame(box, (t) => {
    const w = box.current!.clientWidth, h = box.current!.clientHeight, p = ptr.current, o = s.current;
    const gx = p.inside ? p.x : w * (0.5 + 0.3 * Math.sin(t / 1900)), gy = p.inside ? p.y : h * (0.42 + 0.18 * Math.cos(t / 1400));
    o.x += (gx - o.x) * 0.13; o.y += (gy - o.y) * 0.13;
    lamp.current!.style.transform = `translate3d(${o.x}px,${o.y}px,0) translate(-50%,-50%)`;
    CLUES.forEach(([, x, y], i) => { if (p.inside && !found.includes(i) && Math.hypot(o.x - (x / 100) * w - 90, o.y - (y / 100) * h) < 130) setFound((f) => (f.includes(i) ? f : [...f, i])); });
  });
  return (
    <div className="case fill" ref={box}>
      <div className="case-wall">{[...Array(45)].map((_, i) => <img key={i} src={`/shots/hoichoi/p${(i * 7) % 31 + 1}.webp`} alt="" />)}</div>
      <div className="case-lamp" ref={lamp}><i /><i /><i /><i /></div>
      {CLUES.map(([c, x, y], i) => <p key={c} className={"clue" + (found.includes(i) ? " is-found" : "")} style={{ left: `${x}%`, top: `${y}%` }}>{c}</p>)}
      <p className="case-count">{found.length === 3 ? "Case ready. Scroll." : `${found.length} of 3 clues`}</p>
    </div>
  );
}

// version one was correct and flat; version two bends into a theatre
function Stage() {
  return (
    <Pin h={400} className="stage3" draw={(p, st, t) => {
      const k = smooth(seg(p, 0.34, 0.68)), w = window.innerWidth;
      st.querySelectorAll<HTMLElement>(".poster").forEach((e, i) => {
        // nine across on a wide screen; six by six on a phone, so the wall stands inside it
        const n = PHONE ? 6 : 9, col = i % n - (n - 1) / 2, row = Math.floor(i / n) - (36 / n - 1) / 2, a = col * (PHONE ? 22 : 17) * k, R = w * (PHONE ? 0.4 : 0.72);
        const x = mix(col * w * (PHONE ? 0.145 : 0.118), Math.sin((a * Math.PI) / 180) * R, k), z = (Math.cos((a * Math.PI) / 180) - 1) * -R * k + k * 60;
        e.style.transform = `translate(-50%,-50%) translate3d(${x}px,${row * w * (PHONE ? 0.105 : 0.078) * mix(1, 1.32, k) + Math.sin(t / 1500 + i) * 7 * k}px,${z}px) rotateY(${-a}deg) scale(${mix(1, PHONE ? 1.15 : 1.36, k)})`;
        e.style.opacity = String(mix(0.32, 0.95, k));
      });
      st.querySelector<HTMLElement>(".s-a")!.style.opacity = String(1 - seg(p, 0.28, 0.38)); st.querySelector<HTMLElement>(".s-b")!.style.opacity = String(seg(p, 0.64, 0.74));
    }}>
      {[...Array(36)].map((_, i) => <img key={i} className="poster" src={`/shots/hoichoi/p${(i * 7) % 31 + 1}.webp`} alt="" loading="lazy" />)}
      <p className="big s-a">Version one was correct. Nobody gasped.</p><p className="big s-b">So I gave it a stage.</p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open title={<>The case of the<br /><span className="tone">locked door.</span></>} hint="Take the torch. Three clues are hiding."><Dark /></Open>
      <Intro link={["Try the new plans", "https://hoichoi-beta.vercel.app/plans/"]} more={["Try the new home", "https://hoichoi-nine.vercel.app/home/"]} facts={[["Independent study", "Not made for or with hoichoi"], ["2026", "Research, redesign, demo, film"], ["4.2 stars", "From 238K ratings"], ["₹83 a month", "The best price, and hard to find"]]}>
        hoichoi is the home of Bengali films and series. People love the shows and trip over the door: some pay and are still asked to subscribe, and the best price is one nobody finds. So I designed a better door.
      </Intro>
      <Part title={<>The old plans hid the <span className="tone">good news.</span></>} text="Two big upfront prices and nothing smaller. The new page answers three questions at a glance: what is free, what it costs, and how to leave."><Grid><Pic n="hoichoi/old-plans2" full s={5} kind="site" r="2000 / 1181" note={<><b>Before</b> ₹999 or ₹499, paid upfront.</>} /><Pic n="hoichoi/new-plans2" full s={7} kind="site" r="2000 / 1181" d={1} note={<><b>After</b> Free, or one monthly price, with a free trial.</>} /></Grid></Part>
      <Part title="Three fixes."><List items={[["Let people start small.", "A monthly plan, and a cancel button inside the app."], ["Remember what they came for.", "Press Watch, pay, and the film starts. Not the homepage."], ["Put the free shelf in front.", "Let them fall for a show before asking for money."]]} /></Part>
      <Part title={<>The front page now says <span className="tone">come in.</span></>} text="Same shows, same art. The free row moved from nowhere to first. Drag the line to see."><Compare a="hoichoi/old-home2" b="hoichoi/new-home2" r="2000 / 1181" /></Part>
      <Stage />
      <Wide film="/hero/hoichoi-plans.mp4" note="The working demo: free, or one monthly price." />
      <End id="hoichoi" role="An independent study: research, redesign, working demo and a narrated film, 2026." link={["Walk through the demo", "https://hoichoi-beta.vercel.app/plans/"]} />
    </Shell>
  );
}
