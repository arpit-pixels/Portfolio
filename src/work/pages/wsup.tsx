// WSUP: the case study is a chat. Pick what to ask, then fly through the cast.
import { useEffect, useRef, useState } from "react";
import { Shell } from "../Shell";
import { End, Fly, Open, Pin, clamp, rnd, seg, smooth, mix } from "../kit";
import { PHONE } from "../../phone";

const S = "/shots/wsup/";
const ASK: [string, string[]][] = [
  ["Who designed you?", ["Arpit. The first designer in the room.", "Every screen you're about to fly through, one pair of hands."]],
  ["Are you popular?", ["1.79 million visits in one month.", "17 minutes a sitting. People didn't visit us, they stayed."]],
  ["What nearly broke?", ["He took reference images away once. Our creators were furious.", "He gave them a way back. After that, nothing about a character changed without a warning first."]],
];

function Chat() {
  const [log, setLog] = useState<[boolean, string][]>([[false, "You're finally here."], [false, "Ask me anything about the person who made this place."]]);
  const [left, setLeft] = useState([0, 1, 2]), [busy, setBusy] = useState(false), box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { box.current?.scrollTo({ top: 9999, behavior: "smooth" }); }, [log, busy]);
  const ask = (k: number) => {
    if (busy) return;
    setLog((l) => [...l, [true, ASK[k][0]]]); setLeft((l) => l.filter((x) => x !== k)); setBusy(true);
    ASK[k][1].forEach((m, i) => timers.current.push(window.setTimeout(() => { setLog((l) => [...l, [false, m]]); if (i === ASK[k][1].length - 1) setBusy(false); }, 900 + i * 1300)));
  };
  return (
    <div className="chat">
      <img className="chat-face" src={S + "c5.webp"} alt="" />
      <div className="chat-log" ref={box} aria-live="polite">
        {log.map(([me, m], i) => <p key={i} className={me ? "me" : ""}>{m}</p>)}
        {busy && <p className="typing"><i /><i /><i /></p>}
      </div>
      <div className="chat-ask">
        {left.map((k) => <button key={k} onClick={() => ask(k)} disabled={busy}>{ASK[k][0]}</button>)}
        {!left.length && !busy && <p>Scroll down. My friends are waiting.</p>}
      </div>
    </div>
  );
}

// the last chapter: wsup closed, and the lights went out one window at a time
function Goodbye() {
  return (
    <Pin h={380} className="lights" draw={(p, st) => {
      const n = smooth(seg(p, 0.12, 0.78)) * 28;
      st.querySelectorAll<HTMLElement>(".win").forEach((e, i) => { const k = (i * 11) % 29; e.style.opacity = String(i === 17 ? 1 - seg(p, 0.9, 0.98) * 0.6 : 0.05 + 0.95 * (1 - clamp(n - k))); });
      st.querySelector<HTMLElement>("p")!.style.opacity = String(seg(p, 0.74, 0.86));
    }}>
      <div className="wins">{[...Array(28)].map((_, i) => <img key={i} className="win" src={`${S}c${((i * 5) % 16) + 1}.webp`} alt="" />)}</div>
      <p className="big">In June, we turned the lights off.</p>
    </Pin>
  );
}

const COLS = PHONE ? 11 : 12, ROWS = 132 / COLS; // 132 pieces, one per component in the system
const WHOLE = PHONE ? "/m/shots/wsup/explore.webp" : S + "explore-desktop.webp"; // a phone gets three characters, close up
export default function Page() {
  return (
    <Shell>
      <Open className="chat-open" title={<>Talk to <span className="tone">it.</span></>} hint="This case study answers back.">
        <div className="cast fill" aria-hidden="true">{[0, 1, 2, 3].map((r) => <div key={r} className="cast-row">{[...Array(16)].map((_, i) => <img key={i} src={`${S}c${((i * 3 + r * 5) % 16) + 1}.webp`} alt="" />)}</div>)}</div>
        <Chat />
      </Open>
      <Fly title="Four screens became a world." items={["chat-desktop", "c1", "stories-desktop", "c7", "profile-desktop", "c12", "imagegen-desktop", "c3", "gifts-desktop", "c9", "explore-desktop"].map((n) => n[0] === "c" && n.length < 4 ? { src: S + n + ".webp", w: 15, r: "3 / 4" } : { src: S + n + ".webp", w: 40, r: "1600 / 865" })} />
      <Pin h={340} className="shatter" draw={(p, st) => {
        const q = smooth(seg(p, 0.08, 0.72));
        st.querySelectorAll<HTMLElement>(".bit").forEach((b, i) => {
          const k = smooth(seg(q, rnd(i) * 0.4, 0.6 + rnd(i) * 0.4));
          b.style.transform = k > 0.999 ? "none" : `translate3d(${mix((rnd(i + 9) - 0.5) * 130, 0, k)}vw,${mix((rnd(i + 5) - 0.5) * 130, 0, k)}vh,0) rotate(${mix((rnd(i + 2) - 0.5) * 220, 0, k)}deg) scale(${mix(0.5, 1, k)})`;
        });
        st.querySelector<HTMLElement>(".shatter-a")!.style.opacity = String(1 - seg(p, 0.3, 0.45));
      }}>
        <div className="bits">{[...Array(COLS * ROWS)].map((_, i) => <i key={i} className="bit" style={{ backgroundImage: `url(${WHOLE})`, backgroundPosition: `${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%` }} />)}</div>
        <p className="big shatter-a">132 components.</p>
      </Pin>
      <Goodbye />
      <End id="wsup" role="Founding and lead product designer, web, iOS and Android, November 2024 to June 2026." link={["See the design system", "https://github.com/arpityadav-bst/wsup-screen-library"]} more={["Read the research", "/wsup-competitive-analysis.pdf"]} />
    </Shell>
  );
}
