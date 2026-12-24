// Designer Agent at work: it builds a real screen piece by piece, I point at the one thing
// that is off, it fixes it and writes the rule down. The screen is the one it built for WSUP.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calm, useFrame } from "../kit";

const W = 1400, H = 875, SRC = "/c/wsup/explore.webp";
type Box = [number, number, number, number];   // left, top, width, height on the 1400 x 875 screen
const CARDS: Box[] = [340, 550.5, 761, 971.5, 1182].flatMap((x) => [[x, 190, 198, 351], [x, 553, 198, 322]] as Box[]);
const PARTS: Box[] = [[0, 0, W, 52], [0, 53, 319, 242], [0, 296, 319, 579], [340, 70, 1040, 104], CARDS[0], CARDS[2], CARDS[4], CARDS[6], CARDS[8], CARDS[1], CARDS[3], CARDS[5], CARDS[7], CARDS[9]];
const OFF = 8, LAST = PARTS.length;   // the card that lands wrong; then: I point, it fixes, it remembers
const at = ([l, t, w, h]: Box): CSSProperties => ({ left: `${(l / W) * 100}%`, top: `${(t / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` });
const cut = ([l, t, w, h]: Box): CSSProperties => ({ backgroundImage: `url(${SRC})`, backgroundSize: `${(W / w) * 100}% ${(H / h) * 100}%`, backgroundPosition: `${w < W ? (l / (W - w)) * 100 : 0}% ${h < H ? (t / (H - h)) * 100 : 0}%` });
const Hand = ({ c, x, y, name }: { c: string; x: number; y: number; name: string }) => <span className={"draws-hand " + c} style={{ transform: `translate(${(x / W) * 100}%, ${(y / H) * 100}%)` }}><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1.5 18 11l-7.2 1.6L7.4 20z" /></svg><b>{name}</b></span>;

export function Draws() {
  const [n, setN] = useState(0), box = useRef<HTMLDivElement>(null), next = useRef(0);
  useEffect(() => { new Image().src = SRC; if (calm()) setN(LAST + 3); }, []);
  useFrame(box, (t) => {
    if (calm()) return; if (!next.current) next.current = t + 700; if (t < next.current) return;
    if (n < LAST) { next.current = t + (n < 4 ? 520 : 300); setN(n + 1); } else if (n < LAST + 3) { next.current = t + [900, 2100, 900][n - LAST]; setN(n + 1); } else { next.current = t + 9000; if (n === LAST + 3) setN(LAST + 4); else setN(0); }
  });
  const [l, t, w, h] = PARTS[Math.min(n, LAST - 1)], told = n > LAST, fixed = n > LAST + 1, bad = PARTS[OFF], hand: [number, number] = n < LAST ? [l + w * 0.86, t + h * 0.8] : told ? [bad[0] + 40, bad[1] + 250] : [1100, 760];
  return (
    <div className="draws" ref={box}>
      <div className="draws-in">
        {PARTS.map((b, i) => <i key={i} className={"draws-part" + (i < n ? " is-in" : i === n ? " is-now" : "") + (i === OFF && !fixed ? " is-off" : "") + (i > 3 ? " is-card" : "")} style={at(b)}><s style={cut(b)} /></i>)}
        <Hand c="is-agent" x={hand[0]} y={hand[1]} name="Agent" />
        <Hand c={"is-me" + (told && n < LAST + 4 ? " is-here" : "")} x={told ? 1150 : 1400} y={told ? 330 : 700} name="Arpit" />
        <p className={"draws-say" + (told && n < LAST + 4 ? " is-here" : "")}>This one slipped. Everything stands on the grid.</p>
        <p className={"draws-rule" + (n > LAST + 2 ? " is-here" : "")}><b>taste.md</b> Everything stands on the grid.</p>
      </div>
    </div>
  );
}
