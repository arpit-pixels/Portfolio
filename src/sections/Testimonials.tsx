// A world of voices. The section is tall and its stage sticks. The words of each
// quote hang scattered in the dark ahead of you; scrolling flies you in, they
// gather into one sentence, hold still while you read, then rush past. One voice
// at a time, nothing ever overlaps. Everything is set straight on the elements
// (a transform and an opacity each), so nothing re-renders while you scroll.
// It never stops half way: let go or turn back between two voices and it settles on a
// whole one. It never rewinds either: turn back and all the voices gather in the same
// window. Leave by the top before hearing one and it is ready to start again. Once you have gone
// past, scrolling back finds all the voices together in the same window. A reload
// starts the flight again.
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PHONE } from "../phone";
import { theme } from "../theme/theme";
import { QUOTES } from "./voices-data";

const VIEW = 1000;                          // the viewer's distance, px
const GATHER = 0.5, HOLD = 0.5, LEAVE = 0.4; // how much scroll each part takes (1 = one screen)
const STEP = GATHER + HOLD + LEAVE - 0.18;   // the next voice sets off as this one is almost gone
const FIRST = 0.38;                          // where the first voice sets off, behind the title
const END = FIRST + (QUOTES.length - 1) * STEP + GATHER + 0.45;

let heard = false;   // for this page load only

// a whole picture closest to this moment: the title, or one voice standing still. way: 1 finishes
// the move forwards, -1 backwards, 0 goes to whichever end is nearer
function whole(t: number, way: number) {
  for (let k = 0; k < QUOTES.length; k++) {
    const to = FIRST + k * STEP + GATHER, from = k ? to - STEP + HOLD : 0.12;   // where the one before begins to leave
    if (t <= from) return t;
    if (t < to) return (way > 0 ? t > from + 0.05 : way < 0 ? t > to - 0.05 : t > (from + to) / 2) ? to : from;
  }
  return t;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

// a place in the dark: the deeper it lies the wider it is thrown, so the scatter fills the screen
const far = (a: number, k: number, oz: number) => { const w = (0.3 + k * 0.5) * (1 + oz / 1400); return { ox: Math.cos(a) * w, oy: Math.sin(a) * w, oz }; };

// stars of about the same brightness and width are drawn in one go: some 30 strokes a frame, not 190
const SKY = [...Array(190)].map((_, k) => [rnd(k + 900) * 4200, (rnd(k + 300) - 0.5) * 3, (rnd(k + 600) - 0.5) * 3]);
const heap = new Map<number, Path2D>();
function paintStars(c: CanvasRenderingContext2D, vw: number, vh: number, cam: number, moved: number, sx: number, sy: number) {
  c.clearRect(0, 0, vw, vh); c.lineCap = "round"; heap.clear();
  for (let k = 0; k < 190; k++) {
    const z = (((SKY[k][0] - cam) % 4200) + 4200) % 4200 + 60, s = 420 / z, s2 = 420 / (z + Math.min(700, Math.abs(moved) * 5));
    const X = SKY[k][1] * vw, Y = SKY[k][2] * vh;
    const x = vw / 2 + X * s - sx * 40 * s, y = vh / 2 + Y * s - sy * 26 * s;
    if (x < -40 || x > vw + 40 || y < -40 || y > vh + 40) continue;
    const id = Math.ceil(Math.min(1, (4260 - z) / 1400) * 8) * 100 + Math.round(Math.min(4, 1.3 + s * 1.1) * 4) * 2 + (k % 7 ? 0 : 1);
    let p = heap.get(id); if (!p) heap.set(id, p = new Path2D());
    p.moveTo(x, y); p.lineTo(vw / 2 + X * s2 - sx * 40 * s2 + 0.01, vh / 2 + Y * s2 - sy * 26 * s2);
  }
  heap.forEach((p, id) => { c.globalAlpha = Math.floor(id / 100) / 8; c.lineWidth = Math.floor((id % 100) / 2) / 4; c.strokeStyle = id % 2 ? theme().accent : "#f2f2ec"; c.stroke(p); });
}

type Word = { el: HTMLElement; nx: number; ny: number; ox: number; oy: number; oz: number; r: number; lag: number };
type Voice = { box: HTMLElement; words: Word[]; rest: HTMLElement[]; from: number };

const Words = ({ text, hit }: { text: string; hit: string }) => {
  const words = text.split(" "), h = hit.split(" "), a = words.findIndex((_, i) => h.every((x, j) => words[i + j] === x));
  return <>{words.map((w, i) => <span key={i}><span className={"vw" + (i >= a && i < a + h.length ? " is-hit" : "")}>{w}</span> </span>)}</>;
};

export function Testimonials() {
  const [together, setTogether] = useState(() => heard || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return together ? <Together /> : <Flight onHeard={() => setTogether(true)} />;
}

// all five in the flight's own window: the words of every voice fly in at once and
// find their places round the middle one, over the same stars
const SEATS = [1, 0, 2, 3, 4];   // who sits in the middle first, then the four corners
function Together() {
  const box = useRef<HTMLElement>(null), sky = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!, cv = sky.current!, c = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const voices = [...el.querySelectorAll<HTMLElement>("blockquote")].map((q, k) => ({
      q, near: [1, 0.55, 0.7, 0.62, 0.5][k], rest: q.querySelector<HTMLElement>("footer")!,
      words: [...q.querySelectorAll<HTMLElement>(".vw")].map((w, i) => { const n = k * 40 + i + 1; return { w, ...far(k * 1.3 + i * 2.4, rnd(n + 7), 1200 + rnd(n + 3) * 2600), r: (rnd(n + 5) - 0.5) * 50, lag: rnd(n + 11) * 0.3 + k * 0.05 }; }),
    }));
    let vw = 0, vh = 0, raf = 0, on = false, t0 = 0, done = false, cam = 0, px = 0, py = 0, sx = 0, sy = 0;
    const measure = () => { vw = el.clientWidth; vh = el.clientHeight; const q = Math.min(1.25, window.devicePixelRatio || 1); cv.width = vw * q; cv.height = vh * q; c.setTransform(q, 0, 0, q, 0, 0); if (still) paintStars(c, vw, vh, 0, 0.7, 0, 0); };
    const ro = new ResizeObserver(measure); ro.observe(el); measure();
    const frame = (now: number) => {
      raf = 0; if (!on) return;
      t0 ||= now; const g = Math.min(1, (now - t0) / 1700), moved = 0.7 + 34 * (1 - g) ** 2;
      sx += (px - sx) * 0.05; sy += (py - sy) * 0.05; cam += moved;
      paintStars(c, vw, vh, cam, moved, sx, sy);
      voices.forEach((v, k) => {
        v.q.style.transform = `translate3d(${(-sx * 22 * v.near).toFixed(1)}px,${(-sy * 14 * v.near + Math.sin(now / 2600 + k * 1.7) * 5 * v.near).toFixed(1)}px,0)`;
        if (done) return;
        for (const w of v.words) {
          const e = out(clamp((g - w.lag) / 0.5)), s = VIEW / (VIEW + w.oz * (1 - e));
          w.w.style.transform = `translate3d(${(w.ox * vw * (1 - e) * s).toFixed(1)}px,${(w.oy * vh * (1 - e) * s).toFixed(1)}px,0) scale(${s.toFixed(4)}) rotate(${(w.r * (1 - e)).toFixed(2)}deg)`;
          w.w.style.opacity = clamp((g - w.lag) * 6).toFixed(3);
        }
        v.rest.style.opacity = clamp((g - 0.7) / 0.3).toFixed(3);
      });
      if (g === 1) done = true;
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => { px = (e.clientX / vw - 0.5) * 2; py = (e.clientY / vh - 0.5) * 2; };
    // they gather once a good part of the window is on screen, whichever way you come from
    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting && (t0 > 0 || en.intersectionRatio > 0.3); if (on && !raf) raf = requestAnimationFrame(frame); }, { threshold: [0, 0.35] });
    if (!still) { voices.forEach((v) => { v.rest.style.opacity = "0"; v.words.forEach((w) => { w.w.style.opacity = "0"; }); }); io.observe(el); window.addEventListener("pointermove", move, { passive: true }); }
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", move); };
  }, []);
  return (
    <section ref={box} className="voices chorus" id="voices">
      <canvas className="voices-sky" ref={sky} aria-hidden="true" />
      {SEATS.map((n) => QUOTES[n]).map((t) => (
        <blockquote key={t.name} tabIndex={0}>
          <p className="chorus-big"><Words text={t.big} hit={t.hit} /></p>
          <footer>
            <img className="voice-avatar" src={`/faces/${t.name.split(" ")[0].toLowerCase()}.webp`} alt="" width={240} height={240} loading="lazy" decoding="async" />
            <span><strong>{t.name}</strong><em>{t.role}</em></span>
          </footer>
          <p className="chorus-q">{t.q}</p>
        </blockquote>
      ))}
    </section>
  );
}

function Flight({ onHeard }: { onHeard: () => void }) {
  const track = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, cv = sky.current;
    if (!el || !cv) return;
    const c = cv.getContext("2d")!;
    let vw = 0, vh = 0;

    const voices: Voice[] = [...el.querySelectorAll<HTMLElement>(".voice")].map((box, k) => ({
      box, from: k ? FIRST + (k - 1) * STEP : -9, rest: [...box.querySelectorAll<HTMLElement>(".voice-rest")],
      words: [...box.querySelectorAll<HTMLElement>(".vw")].map((w, i) => {
        const n = k * 40 + i + 1, a = k * 1.3 + i * 2.4;   // the golden angle: evenly round the screen, never in a clump
        return { el: w, nx: 0, ny: 0, ...far(a, rnd(n + 7), 1500 + rnd(n + 3) * 3200), r: (rnd(n + 5) - 0.5) * 50, lag: rnd(n + 11) };
      }),
    }));
    // where each word sits in its finished sentence, measured from the middle of the screen
    const measure = () => {
      vw = window.innerWidth; vh = window.innerHeight;
      const q = Math.min(1.25, window.devicePixelRatio || 1);
      cv.width = vw * q; cv.height = vh * q; c.setTransform(q, 0, 0, q, 0, 0);
      for (const v of voices) for (const w of v.words) {
        w.nx = v.box.offsetLeft + w.el.offsetLeft + w.el.offsetWidth / 2 - vw / 2;
        w.ny = v.box.offsetTop + w.el.offsetTop + w.el.offsetHeight / 2 - vh / 2;
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    voices.forEach((v) => ro.observe(v.box)); ro.observe(document.documentElement);

    let raf = 0, on = false, t = -1, spent = 0, last = 0, idle = 0, most = 0, below = false, cam = 0, px = 0, py = 0, sx = 0, sy = 0, was = -1, moving = 0, peak = 0, touching = false;
    const frame = (now: number) => {
      raf = 0;
      if (!on) return;
      spent += Math.min(400, now - (last || now)); last = now;
      const here = clamp(-el.getBoundingClientRect().top / (el.offsetHeight - vh)) * END;
      if (t < 0) below = here > END * 0.9;            // first met from below (a reload further down): it plays backwards
      if (below && here < FIRST) { below = false; most = 0; }
      if (Math.abs(here - was) > 0.001) { moving = now; was = here; }
      peak = Math.max(peak, here);                      // how far the hand has really gone; the words may be ahead of it
      const held = now - moving > 220;                  // the scroll has stopped
      most = below ? here : Math.max(most, here);
      let goal = most;
      if (below) goal = held ? whole(here, -1) : here;
      else if (here < peak - 0.02) {                              // turned back: hold a whole voice, and once the hand rests bring all five
        goal = whole(most, 0);
        if (held && !touching && here < peak - 0.3 && t > FIRST + GATHER - 0.02) { join(); return; }
      }
      else if (held) goal = most = Math.max(most, whole(most, 1));
      t = t < 0 ? goal : t + (goal - t) * (held ? 0.07 : 0.12);   // glides after the scroll
      sx += (px - sx) * 0.05; sy += (py - sy) * 0.05;
      let speed = 0.12;                                 // the stars race while you travel, idle while you read

      voices.forEach((v, k) => {
        const u = t - v.from, final = k === voices.length - 1;
        const g = k ? clamp(u / GATHER) : 1, l = final ? 0 : k ? clamp((u - GATHER - HOLD) / LEAVE) : clamp((t - 0.12) / 0.5);
        const show = u > 0 && l < 1;
        v.box.style.visibility = show ? "visible" : "hidden"; v.box.classList.toggle("flying", show);
        if (!show) return;
        if (g < 1 || l > 0) speed = 1;
        for (const w of v.words) {
          const e = out(clamp((g - w.lag * 0.25) / 0.75)), q = clamp((l - w.lag * 0.3) / 0.7);
          const d = w.oz * (1 - e) - VIEW * 0.86 * q * q;
          const s = VIEW / (VIEW + d), lean = 14 + (1 - e) * 30;
          const x = (w.nx + w.ox * vw * (1 - e)) * s - w.nx - sx * lean * s, y = (w.ny + w.oy * vh * (1 - e)) * s - w.ny - sy * lean * 0.7 * s;
          w.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)}) rotate(${(w.r * (1 - e)).toFixed(2)}deg)`;
          w.el.style.opacity = (clamp(g * 8) * (0.4 + 0.6 * e) * (1 - clamp((q - 0.35) / 0.5))).toFixed(3);
        }
        const r = clamp((g - 0.8) / 0.2) * (1 - clamp(l / 0.25));
        for (const n of v.rest) { n.style.opacity = r.toFixed(3); n.style.transform = `translate3d(0,${((1 - r) * 24 * (l > 0 ? -1 : 1)).toFixed(1)}px,0)`; }
      });

      const moved = (goal - t) * 900 * speed + 0.7;
      cam += moved;
      paintStars(c, vw, vh, cam, moved, sx, sy);
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => { px = (e.clientX / vw - 0.5) * 2; py = (e.clientY / vh - 0.5) * 2; };
    window.addEventListener("pointermove", move, { passive: true });
    // gone by after really hearing it: once the page rests, swap the long flight for the short view,
    // and move the scroll by exactly what the page lost, so nothing on screen shifts
    const swap = () => {
      if (on) return;
      const box = el.getBoundingClientRect(), past = box.bottom <= 0;
      // a jump straight over it does not count as heard
      if (past ? spent < 400 : spent < 1200 || t < FIRST + GATHER - 0.02) {
        if (box.top > 0) { t = -1; most = 0; peak = 0; below = false; }   // left by the top: ready to start again
        return;
      }
      heard = true;
      const root = document.documentElement, next = el.nextElementSibling as HTMLElement;
      root.style.overflowAnchor = "none";
      const before = next.getBoundingClientRect().top;
      flushSync(onHeard);
      if (past) window.scrollBy({ top: next.getBoundingClientRect().top - before, behavior: "instant" });
      requestAnimationFrame(() => { root.style.overflowAnchor = ""; });
    };
    // turned back in the middle: the same window, now with everybody in it
    const join = () => {
      heard = true; on = false;
      const top = el.getBoundingClientRect().top + window.scrollY, root = document.documentElement;
      root.style.overflowAnchor = "none";
      flushSync(onHeard);
      window.scrollTo({ top, behavior: "instant" });
      requestAnimationFrame(() => { root.style.overflowAnchor = ""; });
    };
    const touch = (e: TouchEvent) => { touching = e.touches.length > 0; };
    const touches = ["touchstart", "touchend", "touchcancel"] as const;
    touches.forEach((n) => window.addEventListener(n, touch, { passive: true }));
    const rest = () => { clearTimeout(idle); if (!on) idle = window.setTimeout(swap, 140); };
    window.addEventListener("scroll", rest, { passive: true });
    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting; last = 0; if (on && !raf) raf = requestAnimationFrame(frame); else rest(); });
    io.observe(el);
    return () => { on = false; cancelAnimationFrame(raf); clearTimeout(idle); window.removeEventListener("scroll", rest); touches.forEach((n) => window.removeEventListener(n, touch)); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", move); };
  }, []);

  return (
    <section ref={track} className="voices" id="voices" style={{ height: `${Math.round(END * (PHONE ? 42 : 50) + 100)}vh` }}>
      <div className="voices-stage">
        <canvas className="voices-sky" ref={sky} aria-hidden="true" />
        <div className="voice"><h2 className="voice-big"><Words text="Step into what people say." hit="say." /></h2></div>
        {QUOTES.map((t) => (
          <blockquote key={t.name} className="voice">
            <p className="voice-big"><Words text={t.big} hit={t.hit} /></p>
            <p className="voice-q voice-rest">{t.q}</p>
            <footer className="voice-rest">
              <img className="voice-avatar" src={`/faces/${t.name.split(" ")[0].toLowerCase()}.webp`} alt="" width={240} height={240} loading="lazy" decoding="async" />
              <span><strong>{t.name}</strong><em>{t.role}</em><em>{t.rel}</em></span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
