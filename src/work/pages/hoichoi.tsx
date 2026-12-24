// Hoichoi: a detective case. Search the dark with a torch, find the clues,
// open the door.
import { lite, PHONE } from "../../phone";
import { useRef, useState, type CSSProperties } from "react";
import { Shell } from "../Shell";
import { mix, seg, smooth, useFrame, usePointer, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Wide, Compare, List, Proof } from "../story";
import { Tries } from "../tries";
import { Doors, Monday } from "./hoichoi-parts";
import "../../styles/pages/hoichoi.css";

const CLUES: [string, number, number][] = [["“I have subscription till June 30 2026 but still your app is asking to subscribe.”", 17, 30], ["Loved: 4.2 stars, 238K ratings", 71, 22], ["Best price ₹83 a month. The page never says so.", 63, 66]];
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
      <div className="case-wall">{[...Array(45)].map((_, i) => <img key={i} src={lite(`/shots/hoichoi/p${(i * 7) % 31 + 1}.webp`)} alt="" />)}</div>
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
        // drawn at its largest size and shrunk at the start, so posters stay sharp; nine across on a wide screen, four across and nine deep on a phone, so the wall fills either one
        const n = PHONE ? 4 : 9, col = i % n - (n - 1) / 2, row = Math.floor(i / n) - (36 / n - 1) / 2;
        // the wall bends without sliding together: the space between posters only ever grows
        const turn = (PHONE ? 20 : 17) * Math.max(k, 0.001), rad = (turn * Math.PI) / 180, gap = w * (PHONE ? mix(0.25, 0.29, k) : mix(0.118, 0.178, k)), R = gap / rad, a = col * rad;
        const y = row * w * (PHONE ? mix(0.16, 0.186, k) : mix(0.078, 0.116, k)) + Math.sin(t / 1500 + col) * 6 * k + 28; // 28: centred in the space under the header
        e.style.transform = `translate(-50%,-50%) translate3d(${Math.sin(a) * R}px,${y}px,${(1 - Math.cos(a)) * R + k * 60}px) rotateY(${-col * turn}deg) scale(${mix(PHONE ? 0.926 : 0.735, 1, k)})`;
        e.style.opacity = String(mix(0.32, 0.95, k));
      });
      st.querySelector<HTMLElement>(".s-a")!.style.opacity = String(1 - seg(p, 0.28, 0.38)); st.querySelector<HTMLElement>(".s-b")!.style.opacity = String(seg(p, 0.64, 0.74));
    }}>
      {[...Array(36)].map((_, i) => <img key={i} className="poster" decoding="async" src={lite(`/shots/hoichoi/p${(i * 7) % 31 + 1}.webp`)} alt="" loading="lazy" />)}
      <p className="big s-a"><span>Version one was correct.<br />Nobody gasped.</span></p><p className="big s-b">So I gave it a stage.</p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open title={<>The case of the<br /><span className="tone">locked door.</span></>} hint="Redesigning how hoichoi sells a subscription. Take the torch, three clues are hiding." link={["Try the new plans", "https://hoichoi-beta.vercel.app/plans/"]} more={["Try the new home", "https://hoichoi-beta.vercel.app/home/"]}><Dark /></Open>
      <Intro facts={[["Design challenge", "How do more people subscribe?"], ["2026", "Research, redesign, demo, film"], ["4.2 stars", "Their app, from 238K ratings"], ["₹83 a month", "The best price, never shown that way"]]}>
        hoichoi is the home of Bengali films and series. People love the shows and trip over the door: some pay and are still asked to subscribe, and the page never says how good the best price is. So I designed a better door.
      </Intro>
      <Part side title={<>Not a content problem. <span className="tone">A door problem.</span></>} text="I expected a hated app. I found a loved one. So I read what people wrote after they tried to pay.">
        <List items={[["“There must be a monthly subscription”", "Play Store, May 2026"], ["“you cannot cancel ur subscription from the app. you need to call them”", "Play Store, May 2026"], ["“Wasted 15 minutes trying to register. OTP never came.”", "Play Store, June 2026"]]} />
      </Part>
      <Proof items={[["230", "Reddit posts gathered, 105 of them useful"], ["0", "monthly plans, and no free trial"], ["1", "free shelf, behind an icon that hides its name"]]} />
      <Part title={<>Three people stand <span className="tone">at the door.</span></>} text="“Get more subscribers” sounds like one problem. The reviews and posts showed me three, and one fix will not help them all."><Doors /></Part>
      <Part title={<>The old plans hid the <span className="tone">good news.</span></>} text="Two big upfront prices and nothing smaller. The new page answers three questions at a glance: what is free, what it costs, and how to leave."><Grid><Pic n="hoichoi/old-plans2" full s={5} kind="site" r="2000 / 1181" note={<><b>Before</b> ₹999 or ₹499, paid upfront.</>} /><Pic n="hoichoi/new-plans2" full s={7} kind="site" r="2000 / 1181" d={1} note={<><b>After</b> Free, or one monthly price, with a free trial.</>} /></Grid></Part>
      <Part title={<>If you fix one thing on <span className="tone">Monday.</span></>} text="Ideas are easy, so I put mine in order. “Make more shows” is not on the list, on purpose. The shows already won.">
        <Grid>
          <div className="pic" style={{ "--s": 7 } as CSSProperties}><Monday /></div>
          <div className="pic first-list" style={{ "--s": 5 } as CSSProperties}><List items={[["First, honest billing.", "And a cancel button inside the app. Least work, loudest complaint."], ["Then, let people start small.", "A free way in and a monthly plan. The riskiest bet, so I would test it early."], ["Last, polish.", "Press Watch on Byomkesh, and the plans page says Byomkesh."]]} /></div>
        </Grid>
      </Part>
      <Part title={<>The front page now says <span className="tone">come in.</span></>} text="Same shows, same art. The free row moved from behind an icon to first. Drag the line to see."><Compare a="hoichoi/old-home2" b="hoichoi/new-home2" r="2000 / 1181" /></Part>
      <Part side flip title={<>The mistake I <span className="tone">took back.</span></>} text="My first report said the preview on hover was dead. It was only slow: my test had not waited long enough. Watching it with my own mouse, a trailer played. So the big fix became a small one: say plainly which episode is free, and offer the trial right there.">
        <Pic n="hoichoi/t-over" full kind="site" r="16 / 10" note="The 8.1 rating and the trending tag are sample data." /></Part>
      <Part title={<>Five doors, <span className="tone">one stayed.</span></>} text="Every version fixed something, and showed me the next thing.">
        <Tries items={[
          { n: "hoichoi/t-v0", name: "Today", why: "A table, two big prices, and no way to start small." },
          { n: "hoichoi/t-three", name: "Three cards", why: "Clearer. But two of them were fighting to be the best one.", at: "50% 0" },
          { n: "hoichoi/t-v1", name: "Two cards", why: "Free or Premium, and a switch for the year. Correct, and flat." },
          { n: "hoichoi/t-v2", name: "On stage", why: "The shows are the reason to pay. Now they stand all around the price." },
          { n: "hoichoi/t-show", name: "It remembers", why: "Come from Byomkesh, and the button says Byomkesh.", won: true },
        ]} />
      </Part>
      <Stage />
      <Wide film="/hero/hoichoi-plans.mp4" note="The working demo: free, or one monthly price." />
      <Part title={<>I told it as a <span className="tone">detective film.</span></>} text="Nine minutes, with my own script and a narrator, made as if I was already on the team. This is a silent cut of under a minute. It shows the first version of the redesign." />
      <Wide film="/hero/hoichoi-film.mp4" r="16 / 9" />
      <Part side title={<>Three numbers that could <span className="tone">prove me wrong.</span></>} text="I only saw hoichoi from the outside. So the film ends with a way to check me. If these don't move, throw my plan away.">
        <List items={[["Price page to paid.", "Do more people who see the plans finish?"], ["Free to paid in three months.", "Does the free shelf grow into customers?"], ["Cancels saved.", "Does an honest exit make people stay?"]]} />
      </Part>
      <End id="hoichoi" role="A design challenge: research, redesign, working demo and a narrated film, 2026." link={["Walk through the demo", "https://hoichoi-beta.vercel.app/plans/"]} />
    </Shell>
  );
}
