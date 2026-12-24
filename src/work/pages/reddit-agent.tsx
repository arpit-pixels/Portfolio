// Reddit Growth Agent: a storm of upvotes, then one comment's trip through
// the gates that keep the agent honest, the day it was called a bot, and the links that were removed.
import "../../styles/pages/reddit-agent.css";
import { useEffect, useRef } from "react";
import { Shell } from "../Shell";
import { clamp, seg, smooth, rnd, say, usePointer, Draw, Pin, End } from "../kit";
import { Intro, Part, Proof, List } from "../story";
import { PHONE, tapped } from "../../phone";
import { theme } from "../../theme/theme";
import { Dots, Hands, Hedge, Said } from "./reddit-agent-parts";

function Climb() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box), prog = useRef(0), pop = useRef<{ x: number; y: number; t: number }[]>([]), was = useRef(0);
  return (
    <Pin h={260} draw={(p, st) => {
      prog.current = p; const k = smooth(seg(p, 0.04, 0.82));
      say(st.querySelector(".karma")!, Math.round(1 + 1079 * k * k).toLocaleString("en-US"));
      say(st.querySelector(".karma-day")!, `Day ${Math.min(4, 1 + Math.floor(k * 4))}`);
    }}>
      <div className="fill" ref={box}>
        <Draw draw={(c, w, h, t) => {
          const n = 14 + Math.round(prog.current * 190), P = ptr.current;
          if (P.clicks !== was.current) for (let i = 0; i < 16; i++) pop.current.push({ x: P.x, y: P.y, t }); was.current = P.clicks;
          const arrow = (x: number, y: number, s: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.1); c.lineTo(x + s * 0.42, y + s * 0.1); c.lineTo(x + s * 0.42, y + s); c.lineTo(x - s * 0.42, y + s); c.lineTo(x - s * 0.42, y + s * 0.1); c.lineTo(x - s, y + s * 0.1); c.closePath(); c.fill(); };
          for (let i = 0; i < n; i++) {
            const z = 0.35 + rnd(i + 3) * 0.9, q = (rnd(i) + (t / 9000) * z * (0.6 + prog.current * 2.2)) % 1, x = rnd(i + 7) * w + Math.sin(t / 900 + i) * 12, y = h * 1.1 - q * h * 1.25;
            const d = Math.hypot(x - P.x, y - P.y), pull = P.inside ? clamp(1 - d / 200) : 0;
            arrow(x + (P.x - x) * pull * 0.4, y + (P.y - y) * pull * 0.4, 9 + z * 13 + pull * 9, i % 5 ? `rgba(255,86,30,${0.18 + z * 0.4})` : "rgba(198,244,50,.85)");
          }
          pop.current = pop.current.filter((o) => t - o.t < 900);
          pop.current.forEach((o, i) => { const q = (t - o.t) / 900, a = i * 0.39; arrow(o.x + Math.cos(a) * q * 190, o.y + Math.sin(a) * q * 190 - q * 60, 12 * (1 - q) + 2, "#c6f432"); });
        }} />
      </div>
      <div className="karma-copy"><h1 className="karma">1</h1><p className="karma-day">Day 1</p><p>{tapped("A Reddit agent I built: past 1,000 karma in four days. Click to help it.")}</p></div>
    </Pin>
  );
}

const G = 18, ASKS = ["Is it too soon to post here?", "Has it said this before?", "Does it sound like a bot?", "Does it break a house rule?", "Is it worth reading?"];
function Gates() {
  const flight = useRef({ cam: -300, bad: 0 }), rem = useRef(16);
  useEffect(() => { const f = () => { rem.current = parseFloat(getComputedStyle(document.documentElement).fontSize); }; f(); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  return (
    <Pin h={360} className="tunnel" draw={(p, st, t) => {
      const cam = p * (G * 300 + 500) - 300, bad = seg(p, 0.42, 0.47), q = (c: string) => st.querySelector<HTMLElement>(c)!;
      flight.current = { cam, bad };
      q(".good").style.transform = `translate(-50%,-50%) translate3d(${Math.sin(t / 800) * 8}px,${Math.cos(t / 950) * 8 - 74}px,0)`;
      q(".spam").style.transform = `translate(-50%,-50%) translate3d(${bad * 34}vw,calc(74px + ${bad * bad * 62}vh),0) rotate(${bad * 75}deg)`;
      q(".spam").style.opacity = String(1 - seg(p, 0.45, 0.5)); const n = clamp(Math.floor((cam + 250) / 300), 0, G); say(q(".tunnel-n"), String(n)); say(q(".tunnel-q"), ASKS[Math.min(ASKS.length - 1, Math.floor((n * ASKS.length) / G))]);
    }}>
      <Draw draw={(c, w, h, t) => {
        const { cam, bad } = flight.current, a = (PHONE ? 34 : 46) * rem.current;
        for (let i = G - 1; i >= 0; i--) {
          const d = i * 300 - cam, s = 700 / Math.max(60, 700 + d); if (d < -620 || d > 4200) continue;
          c.save(); c.translate(w / 2, h / 2); c.rotate(((i * 9 + t / 160) * Math.PI) / 180); c.globalAlpha = clamp(1 - d / 3600) * clamp((d + 620) / 260);
          c.strokeStyle = i === 7 && bad > 0 ? "#ff4d3d" : theme().accent; c.lineWidth = 3 * s; c.beginPath(); c.roundRect((-a / 2) * s, (-a / 2) * s, a * s, a * s, a * 0.27 * s); c.stroke(); c.restore();
        }
      }} />
      <div className="msg good">“Normalisation is the real product sony and microsoft are selling.”</div>
      <div className="msg spam">Great post!! Check out our amazing product</div>
      <p className="big tunnel-say"><b className="tunnel-n">0</b> gates passed<span className="tunnel-q">{ASKS[0]}</span></p>
    </Pin>
  );
}

// 143 lessons drawn from how people reacted, lit one by one
function Lessons() {
  const lit = useRef(0), tall = useRef<number[]>(Array(143).fill(0.3));
  return (
    <Pin h={220} className="lessons" draw={(p, st) => {
      lit.current = Math.round(smooth(seg(p, 0.04, 0.75)) * 143); say(st.querySelector("b")!, String(lit.current));
    }}>
      <div><Draw draw={(c, w, h, t, dt) => {
        const cols = PHONE ? 11 : 13, rows = 143 / cols, gx = PHONE ? 8 : window.innerWidth * 0.01, gy = PHONE ? 8 : window.innerHeight * 0.012, bw = (w - gx * (cols - 1)) / cols, bh = (h - gy * (rows - 1)) / rows, r = Math.min(bw, bh, 32) / 2;
        c.fillStyle = theme().accent;
        for (let i = 0; i < 143; i++) {
          const on = i < lit.current, k = (tall.current[i] += ((on ? 1 : 0.3) - tall.current[i]) * Math.min(1, dt / 90)), y = Math.floor(i / cols) * (bh + gy) + bh / 2;
          c.globalAlpha = on ? 0.65 + 0.35 * Math.sin(t / 500 + i) : 0.07;
          c.beginPath(); c.roundRect((i % cols) * (bw + gx), y - (bh * k) / 2, bw, bh * k, [{ x: r, y: r * k }]); c.fill();
        }
      }} /></div>
      <p className="big"><b>0</b> lessons, each from how people reacted.</p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Climb />
      <Intro facts={[["My own agent", "Built end to end, by me"], ["2026", "April to September"], ["153 comments", "In 34 communities"], ["A real phone", "It opens the app and types"]]}>
        Reddit can smell a bot in one line. So this agent does what a good guest does: it reads the room, says something only when it has something to say, and learns from the replies.
      </Intro>
      <Gates />
      <Part side title={<>It types on a <span className="tone">real phone.</span></>} text="Reddit had closed the easy way in. So the agent picks up an Android phone, opens the post, types its comment and presses Post. My first way of typing dropped letters, so I gave it a keyboard of its own. Then it checks that the comment really landed.">
        <Hands />
      </Part>
      <Part title={<>Then people <span className="tone">answered.</span></>} text="Its best comment got 473 upvotes, 23,000 views and a long argument underneath it. Nobody argues with spam."><Said /></Part>
      <Part title={<>One reader called it <span className="tone">a bot.</span></>} text="And a boring one. In the replies I have on record for 153 comments, nobody else did. That reader was right. The agent looked at what it had written and found the reason: it had agreed with both sides.">
        <div className="ra-hedge"><Hedge /><List items={[["Pick a side.", "A comment that agrees with everybody says nothing."], ["Make one point.", "Not three, and not a summary."], ["Keep it short.", "One honest line beats a careful paragraph."]]} /></div>
      </Part>
      <Lessons />
      <Part title={<>Almost every link <span className="tone">was removed.</span></>} text="In May it posted 14 links in two days and marked them all as done. Three months later I went back and looked. A removed comment still shows on your own profile, so nothing had seemed wrong. Each dot is one comment.">
        <Dots />
        <List items={[["With a link", "12 of the 13 I could check were gone."], ["Without a link", "15 of the 83 I could check were gone."], ["So the links stopped.", "Its next 44 comments carried none, in 21 communities, 19 of them new to it. And now it goes back to check."]]} />
      </Part>
      <Proof items={[["1,080", "karma in four days, starting from 1"], ["153", "comments, across 34 communities"], ["473", "upvotes on the best one"]]} />
      <End id="reddit-agent" role="The loop, the safety system and the self-learning, built end to end, 2026." />
    </Shell>
  );
}
