// Content Studio: headlines on the left, the finished post on the right. The slides turn by
// themselves; click the post to turn one, or a headline to change the story.
import { useRef, useState, type CSSProperties } from "react";
import { calm, useFrame } from "../kit";
import { PHONE } from "../../phone";

const NEWS: [string, string[]][] = [
  ["OpenAI gives ChatGPT a longer memory", ["studio/openai-dreaming-v3-1", "studio/openai-dreaming-v3-3", "studio/openai-dreaming-v3-4"]],
  ["Qwen 3.7 Max takes on Claude for less", ["studio/qwen-37-max-1", "studio/qwen-37-max-2", "studio/qwen-37-max-4"]],
  ["AI disproves an 80-year-old maths idea", ["content-studio/ai-math-proof-1", "content-studio/ai-math-proof-3", "content-studio/ai-math-proof-4"]],
  ["Two AI models get out of their test", ["content-studio/openai-sandbox-escape-1", "content-studio/openai-sandbox-escape-3", "content-studio/openai-sandbox-escape-5"]],
  ["AI is changing who gets a first job", ["content-studio/ai-entry-level-jobs-1", "content-studio/ai-entry-level-jobs-4"]],
];
const TURN = 1900;
export function Press() {
  const [[n, s], set] = useState([0, 0]), box = useRef<HTMLDivElement>(null), next = useRef(0), [, deck] = NEWS[n], many = deck.length;
  const turn = () => set(([a, b]) => (b + 1 < NEWS[a][1].length ? [a, b + 1] : [(a + 1) % NEWS.length, 0]));
  useFrame(box, (t) => { if (!next.current) next.current = t + TURN * 1.4; if (t > next.current && !calm()) { next.current = t + TURN; turn(); } });
  return (
    <div className="press" ref={box}>
      <ul className="press-news">{NEWS.map(([h], i) => <li key={h}><button className={i === n ? "is-on" : ""} onClick={() => { next.current = performance.now() + TURN * 1.6; set([i, 0]); }}>{h}</button></li>)}</ul>
      <button className="press-post" onClick={() => { next.current = performance.now() + TURN * 1.6; turn(); }} aria-label="Next slide">
        {deck.map((f, i) => <img key={f} src={`/c/${f}${PHONE ? "-s" : ""}.webp`} alt="" className={i < s ? "is-gone" : ""} style={{ "--k": Math.min(4, Math.max(0, i - s)), zIndex: 9 - i } as CSSProperties} />)}
        <span className="press-bars">{[...Array(many)].map((_, i) => <i key={i} className={i <= s ? "is-on" : ""} />)}</span>
      </button>
    </div>
  );
}
