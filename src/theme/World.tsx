// The weather of a theme, over the whole site: fireflies and a winged light, which
// follows the pointer (Ocarina of Time), rain and far lightning (Batman), snow that
// leans with the pointer (Christmas). Strong at the top of the page, thin while reading.
import { useEffect, useRef } from "react";
import { useTheme } from "./theme";

const TAU = Math.PI * 2;
const glow = (col: string, r: number) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = r * 2;
  const c = cv.getContext("2d")!, g = c.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.18, `rgba(${col},0.55)`); g.addColorStop(0.5, `rgba(${col},0.12)`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
  return cv;
};

// one leaf of a wing, its root at 0,0 and one unit long
const LEAF = typeof Path2D === "undefined" ? undefined : new Path2D("M0 0C-0.12-0.28-0.16-0.65 0.03-0.96 0.18-0.65 0.14-0.27 0 0Z");
// The fairy is six small pictures, painted once and then only moved: light, four wings, heart. The graphics
// chip does that for next to nothing; painting it anew every frame halved the speed of the page.
const WINGS = [[1, 1], [-1, 1], [1, 0.68], [-1, 0.68]];
const paintFairy = (el: HTMLElement) => {
  const d = 1.3 * Math.min(2, devicePixelRatio || 1), [light, a, b, e, g, heart] = [...el.children] as HTMLCanvasElement[];
  const start = (cv: HTMLCanvasElement, w: number, h: number) => { cv.width = Math.ceil(w * d); cv.height = Math.ceil(h * d); cv.style.width = `${w}px`; cv.style.height = `${h}px`; const c = cv.getContext("2d")!; c.scale(d, d); return c; };
  start(light, 108, 108).drawImage(glow("190,232,255", 128), 0, 0, 108, 108);
  [a, b, e, g].forEach((cv, i) => {   // 34 long, root at the middle of the box
    const [side, long] = WINGS[i], k = 34 * long, c = start(cv, 80 * long, 80 * long); c.translate(40 * long, 40 * long); c.scale(side * k, k);
    const glass = c.createLinearGradient(0, 0, 0, -1); glass.addColorStop(0, "#f4fcff"); glass.addColorStop(0.4, "#a9dcfb"); glass.addColorStop(1, "#6fb9ec");
    c.globalAlpha = 0.9; c.lineWidth = 0.02; c.fillStyle = glass; c.strokeStyle = "#e6f7ff"; c.fill(LEAF!); c.stroke(LEAF!);
  });
  const c = start(heart, 44, 44), white = glow("255,255,255", 64);
  c.globalAlpha = 0.75; c.drawImage(white, 1, 20.4, 42, 3.2); c.globalAlpha = 1; c.drawImage(white, 11, 11, 22, 22); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(22, 22, 4, 0, TAU); c.fill();
};

// snow and fireflies are soft blobs, so half the pixels look the same; the rain has edges to keep
const SHARP = { temple: 0.5, rain: 0.9, xmas: 0.5 };

export function World() {
  const { id } = useTheme(), ref = useRef<HTMLCanvasElement>(null), fly = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || id === "volt" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = cv.getContext("2d")!, touch = !matchMedia("(hover: hover)").matches;
    let w = 0, h = 0, raf = 0, last = 0, u = 1, mx = innerWidth * 0.7, my = innerHeight * 0.4, x = mx, y = my, wind = 0, storm = 6000, top = 1, beatAt = 0, lean = 0, painted = 0, stirred = 0;
    const size = () => { w = innerWidth; h = innerHeight; u = Math.max(0.75, Math.min(1.3, w / 1920)); const q = SHARP[id as keyof typeof SHARP] * Math.min(1.25, devicePixelRatio || 1); cv.width = w * q; cv.height = h * q; c.setTransform(q, 0, 0, q, 0, 0); c.imageSmoothingQuality = "high"; };
    size();
    const N = Math.round((id === "rain" ? 150 : id === "xmas" ? 120 : 54) * (w < 760 ? 0.45 : 1));
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() ** 2 * 0.75, a: Math.random() * TAU, s: 0.6 + Math.random() * 0.8 }));
    const dust = glow("255,226,130", 24), leaf = glow("120,255,170", 24), flake = glow("240,246,255", 16);
    const tail: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
    const parts = fly.current ? [...fly.current.children] as HTMLElement[] : [];
    if (fly.current) paintFairy(fly.current);
    const fairy = (now: number) => {
      const dt = Math.min(50, now - (painted || now)) / 16.7; painted = now;
      // the fairy: always a little late, circling the pointer while it rests
      const t = now / 1000, gx = touch ? w * (0.5 + 0.36 * Math.sin(t * 0.31)) : mx + Math.cos(t * 1.5) * 46 * u, gy = touch ? h * (0.36 + 0.2 * Math.sin(t * 0.47)) : my + Math.sin(t * 1.5) * 24 * u - 14 * u + Math.sin(t * 4.1) * 4;
      const ox = x, oy = y; x += (gx - x) * 0.075 * dt; y += (gy - y) * 0.075 * dt;
      if (Math.random() < Math.min(0.7, 0.05 + Math.hypot(x - ox, y - oy) * 0.06)) tail.push({ x, y, vx: (Math.random() - 0.5) * 0.5, vy: 0.15 + Math.random() * 0.4, t: 1 });
      // four leaf wings that fold and open, faster when it has to catch up, round a white heart with a glint
      const pace = Math.min(1, Math.hypot(x - ox, y - oy) / 5); beatAt += dt * (0.2 + 0.4 * pace); lean += (Math.max(-0.7, Math.min(0.7, (x - ox) * 0.09)) - lean) * 0.1 * dt;
      const fold = 0.5 + 0.5 * Math.cos(beatAt);
      fly.current!.style.transform = `translate3d(${x}px,${y}px,0) rotate(${lean}rad) scale(${u})`;
      parts[0].style.transform = `scale(${(50 + Math.sin(t * 5) * 4) / 54})`;
      for (let i = 0; i < 4; i++) parts[i + 1].style.transform = `rotate(${WINGS[i][0] * (i < 2 ? 0.3 + 0.6 * fold : 2.75 - 0.5 * fold)}rad)`;
    };
    const frame = (now: number) => {
      // slow, soft things look the same at 30 pictures a second as at 60: the fireflies always, the snow past the hero.
      // The fairy keeps every picture while the pointer moves; at rest it moves in step with the
      // fireflies, so every other picture nothing on the page changes and the machine can breathe
      const wait = last && now - last < 30 && (id === "temple" || (id === "xmas" && scrollY > innerHeight * 0.7));
      if (id === "temple" && (!wait || now - stirred < 700)) fairy(now);
      if (wait) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(50, now - (last || now)) / 16.7; last = now;
      top += ((scrollY < innerHeight * 0.7 ? 1 : 0.4) - top) * 0.04 * dt;
      c.clearRect(0, 0, w, h);
      if (id === "temple") {
        P.forEach((p, k) => {
          p.a += 0.012 * dt * p.s; p.y -= 0.00032 * dt * p.s; p.x += Math.sin(p.a) * 0.00022 * dt; if (p.y < -0.03) { p.y = 1.03; p.x = Math.random(); }
          const r = 13 * p.z * u; c.globalAlpha = top * (0.2 + 0.5 * p.z) * (0.55 + 0.45 * Math.sin(p.a * 2.3)); c.drawImage(k % 3 ? dust : leaf, p.x * w - r, p.y * h - r, r * 2, r * 2);
        });
        for (let k = tail.length - 1; k >= 0; k--) { const s = tail[k]; s.t -= 0.016 * dt; if (s.t <= 0) { tail.splice(k, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; const r = 7 * s.t * u; c.globalAlpha = s.t * 0.8; c.drawImage(dust, s.x - r, s.y - r, r * 2, r * 2); }
      } else if (id === "rain") {
        c.lineCap = "round"; c.strokeStyle = "#ffc9c6";
        for (const [lo, hi, lw] of [[0, 0.5, 1], [0.5, 2, 1.6]]) {
          c.globalAlpha = top * (lw > 1 ? 0.3 : 0.17); c.lineWidth = lw * u; c.beginPath();
          P.forEach((p) => { if (p.z < lo || p.z >= hi) return; p.y += 0.024 * dt * (0.5 + p.z); p.x -= 0.0026 * dt * (0.5 + p.z); if (p.y > 1.05) { p.y = -0.08; p.x = Math.random() * 1.15; } const l = (22 + 46 * p.z) * u; c.moveTo(p.x * w, p.y * h); c.lineTo(p.x * w + l * 0.2, p.y * h - l); });
          c.stroke();
        }
        // far lightning, once in a while: the sky behind the hero lights up and dies away
        storm -= dt * 16.7;
        if (storm < 0) { storm = 11000 + Math.random() * 9000; const sky = document.querySelector<HTMLElement>(".hero-world"); if (sky && scrollY < innerHeight) sky.animate({ opacity: [0.62, 1, 0.75, 0.95, 0.62] }, { duration: 1100, easing: "ease-out" }); }
      } else {
        wind += (((mx / w) - 0.5) * 1.1 - wind) * 0.02 * dt;
        P.forEach((p) => {
          p.a += 0.018 * dt * p.s; p.y += 0.0013 * dt * (0.4 + p.z) * p.s; p.x += (Math.sin(p.a) * 0.0004 + wind * 0.0011 * (0.4 + p.z)) * dt;
          if (p.y > 1.03) { p.y = -0.03; p.x = Math.random(); } if (p.x > 1.03) p.x = -0.03; if (p.x < -0.03) p.x = 1.03;
          const r = (2.5 + 8 * p.z) * u; c.globalAlpha = top * (0.3 + 0.6 * p.z); c.drawImage(flake, p.x * w - r, p.y * h - r, r * 2, r * 2);
        });
      }
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; stirred = performance.now(); };
    addEventListener("pointermove", move, { passive: true }); addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("resize", size); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); };
  }, [id]);
  return id === "volt" ? null : <><canvas className="world" ref={ref} aria-hidden="true" />{id === "temple" && <div className="fairy" ref={fly} aria-hidden="true"><canvas /><canvas /><canvas /><canvas /><canvas /><canvas /></div>}</>;
}
