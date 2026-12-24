// Two parts of the WSUP story that needed their own drawing: the people it was
// designed for, and the mess that came before the system.
import { useState, type CSSProperties } from "react";
import { Row } from "../story";

const WHO: [string, string, string, string][] = [
  ["c5", "18%", "Yara, the worldbuilder", "Her character is a person to her. Never change one without telling her."],
  ["c4", "30%", "Jordan, the regular", "Here because he is bored. Give him something good in one tap."],
  ["c9", "8%", "Sam, who hit a wall", "Has reported it five times. Say that we know, and what happens next."],
  ["c10", "6%", "Callum, the detective", "Writes better bug reports than we do. Show him what changed."],
  ["c11", "10%", "Maya, the anchor", "Helps every newcomer. Tell her the news a day early."],
];
export const People = () => (
  <Row w="calc((var(--cols) - 4 * var(--gap)) / 5)">{WHO.map(([p, y, who, need]) => (
    <figure key={p} className="try-card"><div style={{ aspectRatio: "4 / 5", "--at": `50% ${y}` } as CSSProperties}><img src={`/shots/wsup/${p}.webp`} alt="" loading="lazy" decoding="async" /></div><figcaption><b>{who}</b><p>{need}</p></figcaption></figure>
  ))}</Row>
);

// one sprint's worth of drift: three blues, four corners. Press the button and the system arrives.
const SAY = ["Start chat", "Follow", "Claim", "Send gift", "Create", "Buy credits", "Share", "Continue"];
const BLUE = ["#4b3dc8", "#2f6bff", "#6f8cff"], CORNER = ["0.2rem", "0.7rem", "1.4rem", "4rem"], SIZE = [1, 0.8, 1.22, 0.9, 1.1];
export function Mess() {
  const [neat, setNeat] = useState(false);
  return (
    <div className="mess" data-rise>
      <div className={"mess-in" + (neat ? " is-neat" : "")} aria-hidden="true">{SAY.map((s, i) => <span key={s}><i style={{ "--c": BLUE[i % 3], "--r": CORNER[(i * 3) % 4], "--z": SIZE[i % 5], "--t": `${[-3, 2, 0, 4, -2, 1, -4, 3][i]}deg`, "--i": i } as CSSProperties}>{s}</i></span>)}</div>
      <button className="btn btn-ghost" aria-pressed={neat} onClick={() => setNeat(!neat)}>{neat ? "Bring back the mess" : "Clean it up"}</button>
    </div>
  );
}
