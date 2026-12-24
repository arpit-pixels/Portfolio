// Content Studio: headlines on the left, the finished post on the right. The slides turn by
// themselves; click the post to turn one, or a headline to change the story.
import { useRef, useState, type CSSProperties } from "react";
import { calm, useFrame } from "../kit";
import { PHONE } from "../../phone";

const NEWS: [string, string, number][] = [
  ["ChatGPT passes a billion monthly users", "chatgpt-1b-users", 6], ["OpenAI gives ChatGPT a longer memory", "openai-dreaming-v3", 5], ["Qwen 3.7 Max takes on Claude for less", "qwen-37-max", 5],
  ["China plans a $295B AI grid", "china-295b-ai", 6], ["Microsoft launches its own models", "microsoft-mai", 6],
];
const TURN = 1900;
export function Press() {
  const [[n, s], set] = useState([0, 0]), box = useRef<HTMLDivElement>(null), next = useRef(0), [, id, many] = NEWS[n];
  const turn = () => set(([a, b]) => (b + 1 < NEWS[a][2] ? [a, b + 1] : [(a + 1) % NEWS.length, 0]));
  useFrame(box, (t) => { if (!next.current) next.current = t + TURN * 1.4; if (t > next.current && !calm()) { next.current = t + TURN; turn(); } });
  return (
    <div className="press" ref={box}>
      <ul className="press-news">{NEWS.map(([h], i) => <li key={h}><button className={i === n ? "is-on" : ""} onClick={() => { next.current = performance.now() + TURN * 1.6; set([i, 0]); }}>{h}</button></li>)}</ul>
      <button className="press-post" onClick={() => { next.current = performance.now() + TURN * 1.6; turn(); }} aria-label="Next slide">
        {[...Array(many)].map((_, i) => <img key={id + i} src={`/c/studio/${id}-${i + 1}${PHONE ? "-s" : ""}.webp`} alt="" className={i < s ? "is-gone" : ""} style={{ "--k": Math.min(4, Math.max(0, i - s)), zIndex: 9 - i } as CSSProperties} />)}
        <span className="press-bars">{[...Array(many)].map((_, i) => <i key={i} className={i <= s ? "is-on" : ""} />)}</span>
      </button>
    </div>
  );
}
