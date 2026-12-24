// Two parts of the Reddit agent's story: the phone it types on, and its two best comments.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calm, useFrame } from "../kit";
import { Img } from "../story";

const TEXT = "Funny they kept AI Vision+. Brightening the dark corners is basically a soft wallhack, anyone who plays comp shooters knows half the meta is camping shadows. That one shouldve gone too imo.";
/** The comment is typed on the left phone; on the right, the same comment once it was live. */
export function Hands() {
  const box = useRef<HTMLDivElement>(null), t0 = useRef(0), [n, setN] = useState(0);
  useEffect(() => { if (calm()) setN(TEXT.length); }, []);
  useFrame(box, (t) => {
    if (calm()) return; if (!t0.current) t0.current = t + 500;
    const k = Math.floor((t - t0.current) / 48); if (k > TEXT.length + 90) { t0.current = t + 500; return; }
    const m = Math.max(0, Math.min(TEXT.length, k)); if (m !== n) setN(m);
  }, () => { t0.current = 0; });
  return (
    <div className="ra-hands" ref={box}>
      <figure data-rise><div className="ra-phone"><Img n="reddit-agent/type" alt="The Reddit app on an Android phone, with the agent's own keyboard" wide="(max-width: 760px) 44vw, 24vw" /><p aria-hidden="true">{TEXT.slice(0, n)}<i /></p>{n > 0 && <b aria-hidden="true">Post</b>}</div><figcaption>It types.</figcaption></figure>
      <figure data-rise style={{ "--d": 1 } as CSSProperties}><div className="ra-phone"><Img n="reddit-agent/posted" alt="The same comment, live on Reddit" wide="(max-width: 760px) 44vw, 24vw" /></div><figcaption>It is live.</figcaption></figure>
    </div>
  );
}

const SAID = [
  ["The wildest part is a whole generation of console gamers grew up thinking paying for online access is just how gaming works. They never had a PS3 era where it was free. Normalisation is the real product sony and microsoft are selling", "473", "r/pcmasterrace, 23,000 views in two days"],
  ["Kickstarter mmos have like a 95 percent failure rate at this point. The moment you see private chefs and trading cards in the expenses you know the game was never the priority", "349", "r/pcgaming, 14,000 views in three days"],
];
export const Said = () => <div className="said ra-said">{SAID.map(([t, n, r], i) => <figure key={n} data-rise style={{ "--d": i } as CSSProperties}><blockquote>{t}</blockquote><figcaption><b>{n} upvotes</b> {r}</figcaption></figure>)}</div>;
