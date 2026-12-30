// The last thing on the page: Appy at his desk at night, in pixels, and five things
// you can do to him. The scene itself is in src/night/scene.ts.
import { Mail } from "./Mail";
import { rests } from "../phone";
import { useEffect, useRef, useState } from "react";
import { createScene, H, W, type State, type Tool } from "../night/scene";

const HEART = ".##.##.|#######|#######|.#####.|..###..|...#...";
const TOOLS: [Tool, string, string][] = [
  ["praise", "Praise", HEART],
  ["spill", "Spill coffee", "...#..#...|....#..#..|..........|########..|#########.|########.#|########.#|#########.|########..|.######..."],
  ["shout", "Shout", ".......##..|.....####.#|.########..|#########.#|#########..|#########.#|.########..|.##..####.#|.##....##..|.##........"],
  ["paper", "Throw paper", "...####...|.##..#.##.|.#..#...#.|##.#...#.#|#...##.#.#|#.#...#..#|##.#..#.##|.#..##..#.|.##..#.##.|...####..."],
  ["lamp", "Lamp", "..####..|.######.|########|########|########|.######.|..####..|........|..####..|...##..."],
];
const Pixels = ({ map }: { map: string }) => {
  const rows = map.split("|");
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} style={{ width: `${rows[0].length * 0.1875}rem` }} shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d={rows.flatMap((r, y) => [...r].map((v, x) => (v === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
    </svg>
  );
};
const load = (src: string) => new Promise<HTMLImageElement>((done) => { const i = new Image(); i.onload = () => done(i); i.src = src; });

export function Night() {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const game = useRef<((k: Tool) => void) | null>(null);
  const [s, setS] = useState<State>({ mood: 3, lamp: true, end: "", line: "" }), [played, setPlayed] = useState(false), [met, setMet] = useState(false);

  useEffect(() => {
    const el = box.current!, cv = ref.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: ReturnType<typeof createScene> | null = null, timer = 0, calm = 0, hello = 0, on = false, dead = false, from = 0;

    // whole screen pixels only, so every square stays a square; about two fifths of a wide screen
    const size = () => {
      const q = window.devicePixelRatio || 1, phone = el.clientWidth < 760, vw = phone ? cv.parentElement!.clientWidth : el.clientWidth;
      const want = phone ? Math.floor(Math.min(vw / 254, (window.innerHeight * 0.7) / H) * q) : Math.max(2, Math.round(Math.min((vw * 0.42) / W, (window.innerHeight * 0.62) / H) * q));
      const k = Math.max(1, want) / q;
      cv.style.width = `${W * k}px`; cv.style.height = `${H * k}px`;
      from = Math.max(0, W - vw / k); scene?.view(phone ? from : 0);
    };
    const loop = () => { timer = 0; if (!on || !scene) return; scene.draw(); if (!still) timer = window.setTimeout(loop, 41); };
    const go = (k: Tool) => {
      setPlayed(true); clearTimeout(hello); scene?.run(k);
      if (still && scene) { scene.draw(); clearTimeout(calm); const back = () => { scene!.rest(); scene!.draw(); if (scene!.away()) calm = window.setTimeout(back, 5000); }; calm = window.setTimeout(back, 5000); }
    };
    game.current = go;

    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !timer) loop(); }, { rootMargin: "200px" });
    const seen = new IntersectionObserver(([en]) => { if (en.isIntersecting && !still) { seen.disconnect(); setMet(true); hello = window.setTimeout(() => scene?.hello(), 1400); } }, { threshold: 0.5 });
    const ro = new ResizeObserver(size);
    // the pictures are fetched when he is a few screens away, not with the page
    const near = new IntersectionObserver(([en]) => { if (!en.isIntersecting) return; near.disconnect(); Promise.all([load("/img/night.webp"), load("/img/night-poses.webp")]).then(([a, b]) => { if (dead) return; scene = createScene(cv, a, b, still, setS); size(); io.observe(el); seen.observe(cv); }); }, { rootMargin: "2500px" });
    near.observe(el);
    size(); ro.observe(el);

    const spot = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] as const; };
    const click = (e: PointerEvent) => { const [x, y] = spot(e), k = scene?.at(x, y); if (k === "sky") scene!.star(x, y); else if (k) go(k); };
    const over = (e: PointerEvent) => { cv.style.cursor = scene?.at(...spot(e)) ? "pointer" : ""; };
    cv.addEventListener("click", click as (e: MouseEvent) => void); cv.addEventListener("pointermove", over);
    return () => { dead = true; on = false; clearTimeout(timer); clearTimeout(calm); clearTimeout(hello); near.disconnect(); io.disconnect(); seen.disconnect(); ro.disconnect(); cv.removeEventListener("click", click as (e: MouseEvent) => void); cv.removeEventListener("pointermove", over); };
  }, []);

  return (
    <div className="night" ref={box}>
      <div className="night-view"><canvas ref={ref} width={W} height={H} role="img" aria-label="Pixel art: Arpit at his desk at night, typing with a coffee beside him, a starry sky and a city through the window" /></div>
      <p className="sr" aria-live="polite">{s.end === "quit" ? "He walked out." : s.line}</p>
      <p className="sr">{`Mood: ${s.mood} of 6 hearts`}</p>
      <div className="night-bar">
        {/* one line of one height, so nothing under it moves while he is being clicked at */}
        <div className="night-say">
          {s.end === "win" ? <Mail className="night-hire">You won him over. Say hello</Mail> : <p>{s.end === "quit" ? "He walked out. Press anything to bring him back." : "He is working late. Cheer him up, or make it worse."}</p>}
        </div>
        <div ref={rests} className={"night-tools" + (met && !played ? " is-calling" : "")}>
          {TOOLS.map(([k, name, map]) => (
            <button key={k} type="button" className={`night-${k}`} aria-pressed={k === "lamp" ? s.lamp : undefined} onClick={() => game.current?.(k)}>
              <Pixels map={map} /><span>{name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
