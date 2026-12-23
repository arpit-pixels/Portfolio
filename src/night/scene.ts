// The night desk as a small game on a 384 x 192 canvas: twelve ticks a second, two pictures a
// tick, so what flies moves smoothly. Every press does its thing at once, on top of what is already going on;
// his hearts and his words change two or three times a second at most, so bashing is fun and still readable.
// The picture is night.webp; night-poses.webp holds what changes when Appy reacts
// (tools/pixel/poses.py). Tools: spill, praise, shout, paper, lamp, and a poke.
// Six hearts, three to start: none left and he walks out, all six and he is yours.
import { theme } from "../theme/theme";
import { pixelText, textWidth, wrap } from "./font";

export const W = 384, H = 192;
export type Tool = "spill" | "praise" | "shout" | "paper" | "lamp" | "poke";
export type State = { mood: number; lamp: boolean; end: "" | "win" | "quit"; line: string };
const POSE = { wet: 0, proud: 1, ears: 2, stare: 3, gone: 4 };
type Pose = keyof typeof POSE;

const SAY: Record<string, string[]> = {
  spill: ["That was my good shirt!", "It was still hot!", "Who raised you?"],
  praise: ["Stop it. Go on.", "Saving that for my review.", "You have great taste."],
  shout: ["I'm right here!", "Is this a stand-up?", "Put it in a ticket!"],
  paper: ["Nice throw. Wrong bin.", "Was that the brief?", "I recycle, you know."],
  dark: ["Dark mode. Finally."],
  light: ["Light mode? Really?"],
  win: ["So, when do I start?", "Where do I sign?", "Monday works for me."],
  poke: ["Yes?", "Busy. Shipping.", "Still here."],
};
const SCREEN = { tl: [327, 83], tr: [342, 74], bl: [317, 141], br: [331, 145] };
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const sheet = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv.getContext("2d", { willReadFrequently: true })!; };

// the same pixels with the lamp off: the window and the screen keep their light
const dim = (from: CanvasRenderingContext2D) => {
  const { width, height } = from.canvas, to = sheet(width, height), im = from.getImageData(0, 0, width, height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], x = (i / 4) % W;
    const y = Math.floor(i / 4 / W) % H;
    if (width === W && x > 88 && x < 122 && y > 92 && y < 126 && r > 150) { d[i] = 58; d[i + 1] = 44; d[i + 2] = 40; continue; }   // the bulb is out
    if (b > r + 8 || (x > 300 && g > r * 1.1 && g > b * 1.4)) continue;
    d[i] = r * 0.36; d[i + 1] = g * 0.42; d[i + 2] = b * 0.66;
  }
  to.putImageData(im, 0, 0);
  return to;
};

// near-black walls become the page's own ground, so the picture never sits in a box
const ground = (from: CanvasRenderingContext2D, bg: string) => {
  const { width, height } = from.canvas, to = sheet(width, height), im = from.getImageData(0, 0, width, height), d = im.data;
  const g = [1, 3, 5].map((k) => parseInt(bg.slice(k, k + 2), 16));
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const wall = Math.max(d[i], d[i + 1], d[i + 2]) < 24; for (let k = 0; k < 3; k++) d[i + k] = wall ? g[k] : Math.max(d[i + k], g[k]); }
  to.putImageData(im, 0, 0);
  return to;
};

export function createScene(cv: HTMLCanvasElement, base: HTMLImageElement, poses: HTMLImageElement, still: boolean, tell: (s: State) => void) {
  const c = cv.getContext("2d")!;
  const lit = sheet(W, H), acts = sheet(W, H * 6), cup = sheet(28, 22);
  lit.drawImage(base, 0, 0); acts.drawImage(poses, 0, 0);
  let worn = "", looks: HTMLCanvasElement[][] = [];
  const dress = () => {
    const t = theme(); worn = t.id;
    const on = t.id === "volt" ? [lit, acts] : [ground(lit, t.bg), ground(acts, t.bg)], off = [dim(lit), dim(acts)];
    looks = [off.map((c) => ground(c, t.bg).canvas), on.map((c) => c.canvas)];
  };
  const sky = new Uint8Array(W * H), stars: number[][] = [], lamps: number[][] = [];
  const d = lit.getImageData(0, 0, W, H).data;
  for (let y = 14; y < 121; y++) for (let x = 24; x < 360; x++) {
    const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
    if (y < 98 && b - r > 14 && b - g > 10) sky[y * W + x] = 1;
    if (y < 88 && Math.min(r, g, b) > 120 && !(x > 195 && x < 246 && y > 44) && !(x > 300 && x < 324 && y < 44)) stars.push([x, y]);
    if (y > 88 && r > 170 && g > 170 && b < 120 && (x < 90 || (x > 122 && x < 160) || (x > 246 && x < 306))) lamps.push([x, y]);
  }
  // the mug by itself, row by row: where the cup starts and ends, then its handle, never the saucer
  const MUG = { x: 142, y: 147, w: 28, h: 22 };
  {
    const w = lit.getImageData(MUG.x, MUG.y, MUG.w, MUG.h), body = (y: number) => (y < 3 ? 0 : y < 4 ? [5, 18] : y < 5 ? [4, 19] : y < 7 ? [3, 20] : y < 19 ? [3, 19] : y < 20 ? [4, 19] : y < 21 ? [5, 18] : [6, 17]);
    const grip: Record<number, [number, number]> = { 7: [20, 23], 8: [20, 24], 9: [23, 25], 10: [24, 26], 11: [24, 26], 12: [24, 26], 13: [24, 26], 14: [24, 26], 15: [23, 25], 16: [20, 24], 17: [20, 22] };
    for (let y = 0; y < MUG.h; y++) for (let x = 0; x < MUG.w; x++) { const b = body(y), g = grip[y]; if (!(b && x >= b[0] && x <= b[1]) && !(g && x >= g[0] && x <= g[1])) w.data[(y * MUG.w + x) * 4 + 3] = 0; }
    cup.putImageData(w, 0, 0);
  }
  const cups = [dim(cup).canvas, cup.canvas];

  let tick = 0, mood = 3, lamp = true, end: State["end"] = "", line = "", pose: Pose | null = null, until = 0, left = 28;
  type Act = { k: Tool; t: number; n: number; miss: boolean };
  let live: Act[] = [], again = false, half = 0, full = true, refill = 0, count = 0, leaving = false, goneAt = 0, moved = -99, by6 = 0, landed = -99, saidAt = -99, lampAt = -99, cheer = -99;
  let shot: { x: number; y: number; t: number } | null = null, next = 30;
  const balls: number[][] = [], said: Record<string, number> = {};
  const publish = () => tell({ mood, lamp, end, line });
  const pick = (k: string) => SAY[k][(said[k] = (said[k] ?? -1) + 1) % SAY[k].length];
  const px = (x: number, y: number, col: string, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

  // the moment an action lands: his face, his words, the hearts
  const land = (p: Pose, say: string, by: number, hold = 52) => {
    if (leaving || pose === "gone") return;
    if (!still && p !== "wet" && tick - landed < (pose === p ? 8 : 4)) { until = Math.max(until, tick + hold); return; }   // too soon after the last: it was seen, it does not count
    const talk = pose !== p || !line || tick - saidAt >= 18;
    landed = tick; pose = p; until = tick + hold; mood = Math.max(0, Math.min(6, mood + by)); end = "";
    if (by) { moved = tick; by6 = by > 0 ? mood - 1 : mood; }   // the heart that came or went
    if (mood === 0) { line = "Five layoffs couldn't do it. You did."; leaving = true; live = []; again = false; until = tick + 22; }
    else if (mood === 6) { end = "win"; pose = "proud"; until = tick + 44; if (by || talk) { line = pick("win"); saidAt = tick; } if (!by) cheer = tick; }
    else if (talk) { line = pick(say); saidAt = tick; }
    publish();
  };
  const HIT: Record<Tool, number> = { spill: 15, praise: 1, shout: 4, paper: 9, lamp: 0, poke: 0 };   // the tick it lands
  const END: Record<Tool, number> = { spill: 35, praise: 26, shout: 13, paper: 16, lamp: 0, poke: 0 };   // and the last one it is seen
  const hit = (k: Tool) => {
    if (k === "spill") { full = false; land("wet", "spill", -1, 60); }
    if (k === "praise") land("proud", "praise", mood < 6 ? 1 : 0);
    if (k === "shout") land("ears", "shout", -1, 44);
    if (k === "paper") land("stare", "paper", -1);
    if (k === "lamp") { lamp = !lamp; lampAt = tick; land("stare", lamp ? "light" : "dark", 0, 40); publish(); }
    if (k === "poke") land("stare", "poke", 0, 34);
  };
  const bin = (n: number) => { if (balls.length > 5) balls.shift(); balls.push([178 + rnd(n) * 74, 168 + rnd(n + 9) * 5]); };   // where a ball comes to rest
  const run = (k: Tool) => {
    if (pose === "gone" && (still || tick - goneAt > 14)) settle();   // any press brings him back
    const away = leaving || pose === "gone", same = live.filter((a) => a.k === k);
    if (still) { hit(k); if (k === "paper") bin(++count); if (k === "spill") full = true; return; }
    if (k === "lamp" && tick - lampAt < 4) return;   // never a strobe
    if (k === "spill") { if (same.length) { again = true; return; } if (away) return; }   // there is one mug: it pours again when it can
    if (k === "shout") { if (same[0]?.t < 7) return; live = live.filter((a) => a.k !== k); }
    if (same.length > (k === "praise" ? 17 : 7)) live.splice(live.indexOf(same[0]), 1);   // enough in the air: the oldest makes room
    if (line && !pose) { line = ""; until = 0; publish(); }   // he has said his hello
    live.push({ k, t: 0, n: ++count, miss: away });
  };
  const settle = () => {
    if (leaving) { leaving = false; pose = "gone"; goneAt = tick; line = ""; end = "quit"; until = tick + 60; publish(); return; }
    if (pose === "gone") { mood = 3; full = true; balls.length = 0; end = ""; line = "Forgot my coffee."; until = tick + 40; saidAt = tick; landed = tick + 6; pose = "stare"; publish(); return; }
    pose = null; line = ""; until = 0; publish();
  };

  // his hearts, over his head: the one that changes jumps, the last one left beats
  const hearts = () => {
    if (pose === "gone") return;
    for (let k = 0; k < 6; k++) {
      const age = tick - moved, wave = tick - cheer - k, jump = wave >= 0 && wave < 5 && !still ? [2, 4, 4, 2, 0][wave] : k === by6 && age < 9 && !still ? [2, 4, 5, 4, 2, 0, 1, 1, 0][age] : mood === 1 && !k && !still && tick % 10 < 4 ? 1 : 0;
      const x = 192 + k * 10, y = 33 - jump, col = k === by6 && age < 3 ? "#ffffff" : k < mood ? "#ff5d73" : "#3b3b5c";
      px(x, y + 1, col, 7, 2); px(x + 1, y, col, 2); px(x + 4, y, col, 2); px(x + 1, y + 3, col, 5); px(x + 2, y + 4, col, 3); px(x + 3, y + 5, col);
      if (k < mood) px(x + 1, y + 1, "#ffc2cb");
    }
  };
  const bubble = () => {
    const right = pose === "ears" ? 174 : pose === null ? 190 : 184, lines = wrap(line, Math.min(112, right - left - 14));
    const w = Math.max(...lines.map(textWidth)) + 12, h = lines.length * 10 + 7, x = right - w, y = 74 - h;
    px(x + 2, y, "#f2f2ec", w - 4, h); px(x, y + 2, "#f2f2ec", w, h - 4); px(x + 1, y + 1, "#f2f2ec", w - 2, h - 2);
    for (let k = 0; k < 5; k++) px(right - 9 + k, y + h + k, "#f2f2ec", 6 - k);
    lines.forEach((s, k) => pixelText(c, s, x + 6, y + 5 + k * 10, "#14140f"));
  };

  const effects = ({ k: act, t, n: count, miss }: Act) => {
    const f = t - 1 + half / 2;   // where the action is, between two ticks
    if (act === "spill" && f > 0) {
      // straight up beside the chair, over his hair, tipped, and home the same way
      const ease = (a: number, b: number) => { const k = Math.max(0, Math.min(1, (f - a) / (b - a))); return k * k * (3 - 2 * k); };
      const up = ease(0, 7) - ease(28, 34.5), over = ease(5, 11) - ease(24, 30), tip = ease(11, 13.5) - ease(21.5, 24);
      const x = mix(MUG.x + 14, 240, over), y = mix(MUG.y + 11, 25, up) - Math.sin(over * Math.PI) * 4;
      if (f > 12.5 && f < 22.5) {
        // one thread of coffee from the lip to his hair, and what jumps off it
        const from = Math.max(28, 28 + (f - 21) * 14), to = Math.min(pose === "wet" ? 57 : 52, 28 + (f - 12.5) * 16);
        for (let q = from; q < to; q++) { const sway = Math.round(Math.sin(q * 0.45 - f * 1.7) * 0.8); px(226 + sway, q, "#5b2f12", 4); px(227 + sway, q, (q + Math.floor(f * 5)) % 5 ? "#7a431c" : "#b3763d", 2); }
        if (f > 14) for (let n = 0; n < 9; n++) { const u = (f * 0.22 + rnd(n + count)) % 1, side = n % 2 ? 1 : -1; px(228 + side * (4 + u * (8 + rnd(n) * 14)), 55 - Math.sin(u * Math.PI) * (5 + rnd(n + 4) * 7) + u * 12, n % 3 ? "#5b2f12" : "#a2632d", 2, 2); }
      }
      c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate((-Math.round(tip * 7) * 15 * Math.PI) / 180); c.imageSmoothingEnabled = false; c.drawImage(cups[lamp ? 1 : 0], -14, -11); c.restore();
    }
    if (act === "shout") {
      const x = Math.max(left + 2, 84) + Math.min(6, t) * 3;
      pixelText(c, "HEY!", x, 84 + (t % 2), "#14140f", 3); pixelText(c, "HEY!", x - 1, 83 + (t % 2), "#ff6a3d", 3);
      for (let k = 0; k < 3; k++) { const r = 8 + ((t * 4 + k * 9) % 27); for (let a = -5; a < 6; a++) px(x + 58 + Math.cos(a * 0.13) * r, 94 + Math.sin(a * 0.13) * r * 1.5, "#ff6a3d", 1, 2); }
    }
    if (act === "paper") {
      const bx = 178 + rnd(count) * 74, by = 168 + rnd(count + 9) * 5, start = Math.max(60, left), to = Math.min(1, (f - 9) / 7), over = Math.min(1, f / 16);
      const x = miss ? mix(start, bx, over) : f < 9 ? mix(start, 232, f / 9) : mix(232, bx, to), y = miss ? mix(186, by, over) - Math.sin(over * Math.PI) * 90 : f < 9 ? mix(186, 70, f / 9) - Math.sin((f / 9) * Math.PI) * 34 : mix(70, by, to ** 2);
      ball(x, y, t);
    }
    if (act === "praise") for (let k = 0; k < (count % 3 ? 5 : 9); k++) {   // up on both sides of him, his face stays free
      const u = f - k * 0.8; if (u < 0 || u > 20) continue;
      const x = (k % 2 ? 256 : 158) + rnd(k + count * 1.7) * 38 + Math.sin(u * 0.5 + k) * 2, y = 104 - u * 3.2, col = k % 3 ? "#ff5d73" : "#c6f432";
      px(x, y, col, 2, 2); px(x + 3, y, col, 2, 2); px(x, y + 1, col, 5, 2); px(x + 1, y + 3, col, 3); px(x + 2, y + 4, col);
    }
  };
  const ball = (x: number, y: number, k = 0) => {
    const [a, b, e] = lamp ? ["#d9d6c8", "#8f8c7f", "#a9a698"] : ["#4e5a84", "#333b5c", "#3e486c"];
    px(x - 2, y - 3, a, 5, 7); px(x - 3, y - 2, a, 7, 5); px(x - 1 + (k % 2), y - 2, b, 1, 2); px(x + 1, y, b, 1, 2); px(x - 2, y + 1, e, 2); px(x - 1, y + 3, b, 3);
  };
  const fireworks = () => {
    for (let k = 0; k < 4; k++) {
      const age = (tick + k * 9) % 36, n = Math.floor((tick + k * 9) / 36) * 7 + k, cx = 50 + rnd(n) * 245, cy = 26 + rnd(n + 3) * 34, col = ["#c6f432", "#ffb02e", "#ff5d73", "#9db4ff"][n % 4];
      if (age > 20) continue;
      for (let a = 0; a < 18; a++) for (let e = 0; e < 3; e++) {
        const r = Math.max(0, age - e) * 1.25, x = Math.round(cx + Math.cos(a * 0.349) * r), y = Math.round(cy + Math.sin(a * 0.349) * r + age * age * 0.02);
        if (x > 0 && x < W && y > 0 && y < H && sky[y * W + x] && (age < 13 || (a + tick) % 2)) px(x, y, col);
      }
    }
  };

  // the theme's weather, seen through the window
  const weather = () => {
    const id = theme().id;
    if (id === "volt") return;
    for (let k = 0; k < 90; k++) {
      const a = rnd(k + 1), b = rnd(k + 200), v = 0.5 + rnd(k + 400);
      if (id === "rain") { const y = (b * 90 + tick * 7 * v) % 90 + 12, x = Math.round(24 + ((a * 340 - y * 0.25) % 340 + 340) % 340); for (let n = 0; n < 5; n++) if (sky[Math.round(y - n) * W + x]) px(x, y - n, `rgba(255,120,120,${0.5 - n * 0.08})`); }
      if (id === "xmas") { const y = Math.round((b * 86 + tick * 0.7 * v) % 86 + 13), x = Math.round(26 + ((a * 332 + Math.sin(tick * 0.06 + k) * 5) % 332 + 332) % 332); if (sky[y * W + x]) px(x, y, k % 3 ? "#cfdcf5" : "#ffffff", k % 6 ? 1 : 2, k % 6 ? 1 : 2); }
      if (id === "temple" && k < 26) { const y = Math.round(30 + b * 62 + Math.sin(tick * 0.05 + k * 2) * 6), x = Math.round(30 + a * 320 + Math.cos(tick * 0.04 + k) * 8); if (Math.sin(tick * 0.13 + k * 3) > 0 && sky[y * W + x]) px(x, y, k % 2 ? "#ffd667" : "#fff0b8", k % 4 ? 1 : 2); }
    }
    if (id === "xmas") for (let x = 28, k = 0; x < 358; x += 10, k++) { const y = 15 + Math.round(Math.abs(Math.sin(k * 0.52)) * 4), on = Math.floor(tick / 7 + k) % 3; px(x - 5, y - 1, "#1d3a28", 10); px(x, y, on ? ["#ff5a4d", "#ffc95c", "#58d08a", "#6fb2ff"][k % 4] : "#3a3440", 2, 3); }
  };

  const draw = () => {
    if (worn !== theme().id) dress();
    if (!half) {
      for (const a of [...live]) for (let n = a.k === "spill" && again ? 2 : 1; n; n--) { if (a.t === HIT[a.k]) hit(a.k); a.t++; }
      const over = live.filter((a) => a.t > END[a.k]); live = live.filter((a) => a.t <= END[a.k]);
      for (const a of over) { if (a.k === "paper") bin(a.n); if (a.k === "spill") { refill = tick + 10; if (again) { again = false; run("spill"); } } }
      if (until && tick >= until) settle();
      if (!full && tick > refill && !live.some((a) => a.k === "spill")) full = true;
    }
    const [pic, layers] = looks[lamp ? 1 : 0], yell = live.find((a) => a.k === "shout")?.t ?? 0, shake = yell > 4 ? (yell % 2 ? 1 : -1) : 0;
    c.setTransform(1, 0, 0, 1, shake, 0);
    c.drawImage(pic, 0, 0);
    stars.forEach(([x, y], k) => { const v = Math.sin(tick * (0.08 + rnd(k) * 0.16) + k * 9); if (v > 0.35) px(x, y, `rgba(10,10,36,${(v * 0.85).toFixed(2)})`); });
    lamps.forEach(([x, y], k) => { if (rnd(k * 3 + Math.floor((tick + k * 37) / 90)) > 0.72) px(x, y, "#0d0d1c"); });
    weather();
    if (end === "win" && pose) fireworks();
    if (shot) {
      for (let k = 0; k < 16; k++) {
        const x = Math.round(shot.x + (shot.t - k) * 2), y = Math.round(shot.y + (shot.t - k) * 0.9);
        if (k <= shot.t && x > 0 && x < W && y > 0 && y < H && sky[y * W + x]) px(x, y, `rgba(242,242,236,${(1 - k / 16).toFixed(2)})`, 2);
      }
      if ((shot.t += still ? 1 : half) > 46) { shot = null; next = tick + 70 + Math.floor(rnd(tick) * 120); }
    } else if (tick > next) shot = { x: 40 + rnd(tick) * 120, y: 16 + rnd(tick + 5) * 16, t: 0 };

    const flying = live.some((a) => a.k === "spill" && a.t > 0);
    if (pose) c.drawImage(layers, 0, POSE[pose] * H, W, H, 0, 0, W, H);
    if (flying) { c.drawImage(layers, 138, 146, 28, 31, 138, 146, 28, 31); c.drawImage(pic, 170, 146, 1, 20, 166, 146, 4, 20); }   // the desk without the mug
    if (!flying && (pose === "wet" || pose === "gone")) c.drawImage(cups[lamp ? 1 : 0], MUG.x, MUG.y);
    balls.forEach(([x, y]) => ball(x, y));
    if (pose === "wet") for (let k = 0; k < 7; k++) { const f = (tick * 0.7 + k * 5.3) % 22; px([206, 214, 241, 236, 192, 282, 226][k], [70, 128, 66, 96, 140, 136, 140][k] + f, "#6d3a17", 1, 2); }

    // steam: two threads that wander as they climb and thin out
    if (full && !flying) for (let k = 0; k < 18; k++) for (const [ox, ph] of [[153, 0], [156, 2.2]]) {
      const up = (k + tick * 0.5) % 18, x = ox + Math.sin(up * 0.42 + ph + tick * 0.05) * (0.6 + up * 0.13);
      if ((k + ox) % 6 <= 3.9) px(x, 149 - up, `rgba(214,226,170,${(0.62 * (1 - up / 18)).toFixed(2)})`);
    }
    // the code on the screen climbs, a line at a time, along the slant of the glass
    const roll = Math.floor(tick / 5);
    for (let k = 0; k < 14; k++) {
      const v = (k + 0.6) / 14.4, n = k + roll, from = 0.1 + Math.floor(rnd(n) * 3) * 0.13, to = from + 0.18 + rnd(n + 50) * 0.5;
      const typed = k === 13 ? Math.min(1, (tick % 5) / 4) : 1;
      if (rnd(n + 9) > 0.86) continue;
      const x0 = mix(SCREEN.tl[0], SCREEN.bl[0], v), y0 = mix(SCREEN.tl[1], SCREEN.bl[1], v), x1 = mix(SCREEN.tr[0], SCREEN.br[0], v), y1 = mix(SCREEN.tr[1], SCREEN.br[1], v);
      for (let x = Math.round(mix(x0, x1, from)); x < mix(x0, x1, Math.min(0.9, from + (to - from) * typed)); x++)
        px(x, mix(y0, y1, (x - x0) / (x1 - x0)), rnd(n + 20) > 0.7 ? "#2d4a00" : "#5f8a08", 1, 2);
    }
    if (!pose) {
      // hands: bursts of typing with short rests, the pressed keys light up; and a blink
      if (tick % 64 < 46 && (tick >> 1) % 2) { c.drawImage(pic, 285, 147, 14, 13, 285, 146, 14, 13); const k = Math.floor(rnd(tick) * 22); px(300 + k, 162 - k * 0.14, "#f2ffd0", 2); }
      if (tick % 58 < 2) { px(231, 75, lamp ? "#c9773f" : "#48323a", 7, 4); px(231, 78, "#3a2016", 6); }
    }
    hearts();
    live.forEach(effects);
    if (line) bubble();
    if (still) { tick++; return; }
    half = 1 - half; if (!half) tick++;
  };

  // what lies under the pointer
  const at = (x: number, y: number): Tool | "sky" | "" => x > 142 && x < 171 && y > 146 && y < 172 ? "spill" : x > 64 && x < 122 && y > 94 && y < 172 ? "lamp" : x > 164 && x < 266 && y > 44 && y < 166 ? "poke" : sky[Math.floor(y) * W + Math.floor(x)] ? "sky" : "";
  return {
    run, draw, at,
    away: () => pose === "gone",
    star: (x: number, y: number) => { shot = { x: x - 8, y: y - 4, t: 0 }; },
    view: (from: number) => { left = Math.max(28, from + 4); },
    hello: () => { if (!line && !live.length && !pose) { line = "Go on, press something."; until = tick + 60; publish(); } },
    rest: () => { if (until) { tick = until; settle(); } },
  };
}
