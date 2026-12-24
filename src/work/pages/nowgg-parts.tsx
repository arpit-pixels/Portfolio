// The game page as it was, seven jobs at once, laid over the real one. The six that were not Play drop away.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Img } from "../story";

// what each one was, then where it sits: left, top, width, height in percent
const JOBS: [string, number, number, number, number][] = [
  ["Sell the game", 7, 12, 26, 32], ["Specs", 7, 48, 26, 36], ["Reviews", 36, 12, 28, 22],
  ["Related games", 36, 70, 28, 22], ["Chat", 67, 12, 26, 44], ["Offers", 67, 60, 26, 32],
];
export function Clear() {
  const [clear, setClear] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {   // it clears itself once, a moment after you reach it
    let id = 0;
    const io = new IntersectionObserver(([e]) => { clearTimeout(id); if (e.isIntersecting) id = window.setTimeout(() => { setClear(true); io.disconnect(); }, 2200); }, { threshold: 0.7 });
    io.observe(box.current!);
    return () => { io.disconnect(); clearTimeout(id); };
  }, []);
  return (
    <div data-rise>
      <div className={"ng-page" + (clear ? " is-clear" : "")} ref={box}>
        <Img n="nowgg/game1" alt="The now.gg game page: the game, and one pink Play button" wide="(max-width: 760px) 92vw, 60vw" />
        {JOBS.map(([name, x, y, w, h], i) => <span key={name} aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, "--i": i, "--t": `${i % 2 ? 9 : -7}deg` } as CSSProperties}><b>{name}</b><i /><i /><i /></span>)}
      </div>
      <button className="btn btn-ghost ng-put" aria-pressed={!clear} onClick={() => setClear(!clear)}>{clear ? "Put the other six back" : "Clear the page"}</button>
    </div>
  );
}
