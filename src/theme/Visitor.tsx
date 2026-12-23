// Someone who turns up while you scroll, now and then and never where you expect. Christmas: a cat leans in from
// any edge and throws a snowball at the screen. Batman: a cat in a cowl swings across on a line. The other two
// worlds have their own company (the cats in the hero, the fairy). Every part is a picture that is only moved.
import { useEffect, useRef } from "react";
import { useTheme } from "./theme";
import "./visitor.css";

const rnd = (a: number, b: number) => a + Math.random() * (b - a), wait = (ms: number) => new Promise((go) => setTimeout(go, ms));
const add = (box: HTMLElement, tag: string, name: string) => { const e = document.createElement(tag); e.className = name; box.append(e); return e; };
const move = (e: Element, frames: Keyframe[], duration: number, easing = "ease-out", delay = 0) => e.animate(frames, { duration, easing, delay, fill: "both" }).finished;

// what is left on the glass: three thousand lit grains, big and packed in the heart, fine and thrown far
// at the rim, further in some directions than in others; thrown anew every time
const grain = (rim: string, mid: string) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const c = cv.getContext("2d")!, g = c.createRadialGradient(25, 22, 2, 32, 32, 31);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, mid); g.addColorStop(0.86, rim); g.addColorStop(1, rim + "00"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return cv;
};
function splat(cv: HTMLCanvasElement, size: number) {
  const d = Math.min(2, devicePixelRatio || 1), c = cv.getContext("2d")!; cv.width = cv.height = size * d; cv.style.width = cv.style.height = `${size}px`; c.scale(d, d); c.translate(size / 2, size / 2);
  const R = size / 2, kinds = [grain("#dbe5f4", "#f8fbff"), grain("#eaf1fb", "#ffffff"), grain("#c6d4ea", "#eff5fd")], turn = rnd(0, 6.28);
  const reach = (a: number) => 0.72 + 0.16 * Math.sin(a * 3 + turn) + 0.12 * Math.sin(a * 7 + turn * 2.3) + 0.1 * Math.sin(a * 13 + turn * 4.1);
  const bits = Array.from({ length: 3200 }, (_, i) => { const a = rnd(0, 6.28), q = Math.random() ** (i % 3 ? 0.75 : 0.45), l = Math.min(0.97, q * reach(a) * (i % 9 ? 0.86 : 1.15)); return { x: Math.cos(a) * l * R, y: Math.sin(a) * l * R, l, r: R * (0.05 * Math.max(0, 1 - l / 0.72) ** 0.5 + rnd(0.003, 0.016)) * rnd(0.45, 1.15) }; }).sort((p, q) => q.r - p.r + rnd(-0.04, 0.04) * R);
  c.fillStyle = "rgba(4, 10, 26, 0.16)"; for (const b of bits) if (b.r > R * 0.02) { c.beginPath(); c.arc(b.x + R * 0.012, b.y + R * 0.03, b.r, 0, 7); c.fill(); }
  bits.forEach((b, i) => c.drawImage(kinds[i % 3], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2));
}

async function snowball(box: HTMLElement) {
  const w = innerWidth, h = innerHeight, cat = Math.min(w * 0.5, h * 0.42, 340), edge = ["left", "right", "bottom", "top"][Math.floor(Math.random() * 4)];
  // where its feet are, and which way is up for it: always into the screen
  const turn = { left: 90, right: -90, bottom: 0, top: 180 }[edge]!, side = edge === "left" || edge === "right", along = rnd(0.28, 0.72);
  const x = edge === "left" ? 0 : edge === "right" ? w : w * along, y = edge === "top" ? document.querySelector(".hdr")?.clientHeight ?? 0 : edge === "bottom" ? h : h * along;
  const el = add(box, "div", "vis-cat"), img = add(el, "img", "") as HTMLImageElement, ball = add(box, "i", "vis-ball");
  el.style.visibility = "hidden"; img.src = "/cats/xmas-3.webp"; await img.decode(); el.style.width = `${cat}px`;   // never seen before it has its place
  // leaning a little to the side its raised paw is not on
  const pose = (out: number, lean = 0, tall = 1) => `translate(${x}px, ${y}px) translate(-50%, -100%) rotate(${turn}deg) translateY(${(1 - out) * 104 + 13}%) rotate(${lean}deg) scaleY(${tall})`;
  const come = move(el, [{ transform: pose(0) }, { transform: pose(1.02, -4), offset: 0.7 }, { transform: pose(0.94, 0) }], 520); el.style.visibility = ""; await come;
  // on top of the paw, right of its middle, turned with the cat
  const paw = (out: number, lean: number) => {
    const a = (turn * Math.PI) / 180, l = (lean * Math.PI) / 180, px = cat * 0.3, py = -cat * 0.8, qx = px * Math.cos(l) - py * Math.sin(l), qy = px * Math.sin(l) + py * Math.cos(l) + cat * ((1 - out) * 1.04 + 0.13);
    return [x + qx * Math.cos(a) - qy * Math.sin(a), y + qx * Math.sin(a) + qy * Math.cos(a)];
  };
  const [sx, sy] = paw(0.94, 0), [fx, fy] = paw(0.9, 13);
  const size = Math.min(w * 0.72, h * 0.62, 520), tx = Math.max(size * 0.4, Math.min(w - size * 0.4, w * rnd(0.34, 0.66))), ty = h * rnd(0.36, 0.6), r = cat * 0.15;
  ball.style.width = ball.style.height = `${r}px`;
  const at = (bx: number, by: number, s: number, spin = 0) => `translate(${bx - r / 2}px, ${by - r / 2}px) rotate(${spin}deg) scale(${s})`;
  await Promise.all([move(ball, [{ transform: at(sx, sy, 0) }, { transform: at((sx + fx) / 2, (sy + fy) / 2, 1), offset: 0.5 }, { transform: at(fx, fy, 1) }], 420, "cubic-bezier(0.3, 0, 0.3, 1)"), move(el, [{ transform: pose(0.94) }, { transform: pose(0.9, 13) }], 420, "cubic-bezier(0.3, 0, 0.3, 1)")]);
  const back = 0.22, mx = (fx + tx) / 2 + (side ? 0 : w * 0.04), my = (fy + ty) / 2 - h * 0.09;   // it rises on its way, then fills the glass
  void move(el, [{ transform: pose(0.9, 13) }, { transform: pose(1.03, -15, 1.04), offset: back }, { transform: pose(0.95, -5) }], 620);
  await wait(70);
  await move(ball, [{ transform: at(fx, fy, 1) }, { transform: at(mx, my, 1.7, 200) }, { transform: at(tx, ty, (size * 0.5) / r, 420) }], 430, "cubic-bezier(0.5, 0, 0.9, 0.6)");
  ball.remove();
  const mark = add(box, "canvas", "vis-splat") as HTMLCanvasElement; splat(mark, size); const s = (k: number, down = 0, t = 1) => `translate(${tx - size / 2}px, ${ty - size / 2 + down}px) scale(${k}, ${k * t})`;
  for (let i = 0; i < 12; i++) { const c = add(box, "i", "vis-ball"), q = rnd(6, 16), g = rnd(0, 6.28), l = size * rnd(0.5, 0.95), ex = tx + Math.cos(g) * l, ey = ty + Math.sin(g) * l; c.style.width = c.style.height = `${q}px`; void move(c, [{ transform: `translate(${tx}px, ${ty}px)`, opacity: 1 }, { transform: `translate(${ex}px, ${ey}px)`, opacity: 1, offset: 0.45, easing: "ease-in" }, { transform: `translate(${ex}px, ${ey + h * 0.3}px)`, opacity: 0 }], rnd(700, 1100)); }
  void move(el, [{ transform: pose(0.95, -5) }, { transform: pose(1.02, 3), offset: 0.35 }, { transform: pose(0) }], 620, "ease-in-out", 650);
  await move(mark, [{ transform: s(0.45) }, { transform: s(1.06), offset: 0.6 }, { transform: s(1) }], 190);
  // it lets go slowly and slides off, so what is under it can be read again soon
  await move(mark, [{ transform: s(1), opacity: 1 }, { transform: s(1, size * 0.03, 1.03), opacity: 1, offset: 0.4 }, { transform: s(0.98, size * 0.34, 1.16), opacity: 0 }], 1700, "ease-in", 300);
}

const SWING = 3800;   // one crossing, unhurried
async function swing(box: HTMLElement) {
  const w = innerWidth, h = innerHeight, way = Math.random() < 0.5 ? 1 : -1, tall = Math.min(h * 0.5, w * 0.72, 430);
  // the line hangs from a point high above the screen; he swings through the middle of it like a pendulum
  const line = Math.max(h * rnd(0.95, 1.1), w * 0.62), top = h * rnd(0.12, 0.24) - line, far = (Math.asin(Math.min(0.9, (w / 2 + tall) / (line + tall / 2))) * 180) / Math.PI;
  const arm = add(box, "div", "vis-arm"), rope = add(arm, "i", "vis-rope"), el = add(arm, "img", "vis-bat") as HTMLImageElement;
  arm.style.visibility = "hidden"; el.src = "/cats/bat.webp"; await el.decode(); arm.style.top = `${top}px`; rope.style.height = `${line}px`; el.style.height = `${tall}px`; el.style.top = `${line}px`;
  const k = way > 0 ? 1 : -1, hang = (r: number) => `translateX(calc(var(--paw) * -1)) scaleX(${k}) rotate(${r}deg)`;
  void move(el, [{ transform: hang(-9) }, { transform: hang(2), offset: 0.5 }, { transform: hang(11) }], SWING, "linear");
  const go = move(arm, [{ transform: `rotate(${far * way}deg)` }, { transform: "rotate(0deg)", easing: "cubic-bezier(0.33, 0, 0.64, 1)" }, { transform: `rotate(${-far * way}deg)` }], SWING, "cubic-bezier(0.36, 0, 0.67, 1)"); arm.style.visibility = ""; await go;
}
// Lightning, and for the blink of it he is there on the right, close up, still, watching. Then the wall is empty.
async function glimpse(box: HTMLElement) {
  const h = innerHeight, phone = innerWidth < 760, tall = h * (phone ? 1.25 : 1.6), top = h * 0.36 - tall * 0.18, sky = add(box, "div", "vis-flash"), him = add(box, "div", "vis-hang"), rope = add(him, "i", "vis-rope"), el = add(him, "img", "vis-bat") as HTMLImageElement;
  him.style.visibility = "hidden"; el.src = "/cats/bat.webp"; await el.decode();
  // placed by his face: 18% down the picture, and a little to the right of the paw he hangs by
  him.style.left = `${innerWidth * (phone ? 0.7 : 0.8) - tall * 0.092}px`; rope.style.height = `${Math.max(0, top)}px`; el.style.top = `${top}px`; el.style.height = `${tall}px`;
  const seen = (v: number[], at: number[]) => v.map((opacity, k) => ({ opacity, offset: at[k] })), at = [0, 0.04, 0.14, 0.2, 0.26, 0.6, 1];
  void move(sky, seen([0, 0.5, 0.1, 0.06, 0.42, 0.14, 0], at), 1000, "linear");
  const go = move(him, seen([0, 1, 0.2, 0, 1, 1, 0], at), 1000, "linear"); him.style.visibility = ""; await go;
}
const ACTS = { xmas: snowball, rain: swing };

export function Visitor() {
  const { id } = useTheme(), box = useRef<HTMLDivElement>(null), act = id === "xmas" || id === "rain" ? ACTS[id] : null;
  useEffect(() => {
    if (!act || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current!;
    // the first comes early, so it is seen; the next ones only after a good while of time and of page
    let y = scrollY, gone = 0, need = innerHeight * rnd(0.9, 1.5), from = 0, busy = false, shown = id !== "rain";
    const scroll = () => {
      gone += Math.min(innerHeight * 0.5, Math.abs(scrollY - y)); y = scrollY;
      // Batman shows himself the first time the second section is reached; until then and after it he only swings by
      const note = shown || busy ? null : document.querySelector("[data-glimpse]")?.getBoundingClientRect();
      if (note && note.bottom > innerHeight) {
        if (note.top > innerHeight * -0.15 || document.hidden || document.querySelector("dialog[open]")) return;
        shown = busy = true;
        glimpse(el).catch(() => {}).finally(() => { el.replaceChildren(); busy = false; gone = 0; need = innerHeight * rnd(1.5, 3); from = performance.now() + 6000; });
        return;
      }
      if (busy || gone < need || performance.now() < from || document.hidden || document.querySelector("dialog[open]")) return;
      busy = true;
      act(el).catch(() => {}).finally(() => { el.replaceChildren(); busy = false; gone = 0; need = innerHeight * rnd(2.5, 5); from = performance.now() + rnd(14000, 26000); });
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => { removeEventListener("scroll", scroll); el.replaceChildren(); };
  }, [act, id]);
  return act && <div className="visitor" ref={box} aria-hidden="true" />;
}
