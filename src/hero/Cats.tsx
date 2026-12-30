// Cats behind him. They come up on the beat, dance on it and drop back, all timed by the
// music's own clock. Every world has its own cats, and they move the way its song does: pop bounces, the
// ocarina sways, the solo violin is followed note by note, the bells jump. Without music, one looks out and offers it.
import { useEffect, useRef } from "react";
import { ASKER, ASK_STAY, askWords, useAsk } from "../theme/Ask";
import { beat, toggleMusic, useMusic } from "../theme/music";
import { useTheme, type ThemeId } from "../theme/theme";
import { ACCENTS, LOUD, TUNE } from "./violin";
import "./cats.css";

// Only round his shoulders, where there is room. Where a cat's feet are, as a share of his box: out in the open, and tucked in behind him
type Spot = { x: number; y: number; r: number; hx: number; hy: number };
const SPOT = {
  left: { x: 0.27, y: 0.7, r: -7, hx: 0.42, hy: 1.05 },
  right: { x: 0.745, y: 0.7, r: 7, hx: 0.66, hy: 1.05 },
  sign: { x: 0.77, y: 0.575, r: 5, hx: 0.66, hy: 1.05 },
  backR: { x: 0.76, y: 0.74, r: 24, hx: 0.6, hy: 1.05 },
} satisfies Record<string, Spot>;
// a phone has no room to lean out sideways: they stay nearer and more upright
const TIGHT: Partial<Record<keyof typeof SPOT, Spot>> = { backR: { ...SPOT.right, y: 0.74, r: 12 } };
// the edge of his shoulders, [how far down, left, right], the tightest of his four looks. No cat's lower corner
// ever goes past it, whatever the dance: the cut under a cat is never seen.
const BODY = [[0.5, 0.275, 0.743], [0.54, 0.202, 0.803], [0.58, 0.174, 0.825], [0.62, 0.151, 0.84], [0.66, 0.137, 0.85], [0.7, 0.126, 0.86], [0.75, 0.114, 0.874], [0.8, 0.103, 0.887], [0.9, 0.091, 0.904], [2, 0.091, 0.904]];
const edge = (y: number, side: 1 | 2) => { const i = Math.max(1, BODY.findIndex((e) => e[0] > y)), a = BODY[i - 1], b = BODY[i] ?? a, k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0] || 1))); return a[side] + (b[side] - a[side]) * k; };
const FOOT = [0.215, 0.255, 0.1, 0.29];   // half as wide as each cat is at its cut edge, as a share of its picture
type Place = keyof typeof SPOT;
// cat (0 peeks, 1 thumbs up, 2 sign, 3 waves) and place. Every three bars someone comes up for two of
// them, one cat at a time, and now and then a pair, one on each side.
const DANCE: [cat: number, at: Place][][] = [
  [[0, "left"]], [[1, "right"]], [[3, "left"]], [[2, "sign"]], [[1, "left"]], [[0, "left"], [3, "right"]],
  [[3, "right"]], [[1, "left"]], [[2, "sign"]], [[0, "left"]], [[1, "backR"]], [[3, "left"], [1, "right"]],
];
const STAY = 8;
// said in a new order each visit, none twice until all have been said; every third time they only dance
const ANY = ["That is my human!", "My song!", "Paws up!", "Do the paw!", "One more time!", "He designs. I nap.", "Encore!", "Meow means yes.", "Feel that beat?", "I taught him this.", "Tail check. Good."];
const SAY: Record<ThemeId, string[]> = {
  volt: ["Psst.", "Good human.", "Turn it up!", "Ship it!", "Pixel perfect. Purr.", ...ANY],
  temple: ["Found him.", "Worth the quest.", "Hey! Over here!", "Secret found.", "Play it again!", "Legend says yes.", "Main quest: look around.", "I know this tune.", "Follow him!", "Encore!", "Tail check. Good."],
  rain: ["He is the one.", "Case closed.", "I own the night.", "Trust the cat.", "I am watching.", "Look closer. Now.", "Good. Very good.", "Nine lives. One pick.", "I work nights.", "...", "Stay a while.", "Approved.", "Shh."],
  xmas: ["Ho ho ho.", "Best gift.", "Jingle that!", "Top of the list.", "All I want: him.", "Snow? I said fish.", "Unwrap him.", ...ANY],
};
const SIGN = ["Hi there", "This one", "Meow", "Say hi"], SHORT = ["Him.", "Yes.", "Hi."];   // his collar in the night theme leaves room for one word
const mix = (a: string[]) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// the dances, each from the beat alone: sideways and up as a share of the cat, lean in degrees, height, and turn of the picture
type Step = { x?: number; y?: number; r?: number; h?: number; turn?: number };
const out3 = (k: number) => 1 - (1 - Math.min(1, k)) ** 3;
const MOVES: ((b: number) => Step)[] = [
  (b) => { const hop = Math.abs(Math.sin(Math.PI * b)); return { y: hop * 0.09, r: Math.sin(Math.PI * (b + 0.5)) * 8, h: 1 - (1 - hop) ** 6 * 0.09 }; },   // bounce
  (b) => { const f = b % 1, s = (Math.floor(b) % 2 ? 1 : -1) * (2 * out3(f * 2.6) - 1); return { x: s * 0.08, y: Math.sin(Math.PI * Math.min(1, f * 2.6)) * 0.05, r: s * 9 }; },   // side step
  (b) => { const d = (1 - (b % 1)) ** 3; return { r: d * (Math.floor(b / 2) % 2 ? 10 : -10), h: 1 - d * 0.1 }; },   // head bang
  (b) => { const s = Math.sin(Math.PI * 4 * b); return { x: s * 0.022, r: s * 5, h: 1 - Math.abs(Math.sin(Math.PI * b)) * 0.06 }; },   // shimmy
  (b) => { const q = b % 2; return q < 1 ? { h: 1 - Math.sin(Math.PI * q) * 0.13 } : { y: Math.sin(Math.PI * (q - 1)) * 0.2, r: Math.sin(Math.PI * 2 * (q - 1)) * 7, h: 1 + Math.sin(Math.PI * (q - 1)) * 0.05 }; },   // crouch, jump
  (b) => { const k = Math.floor(b / 2) % 2, e = out3((b % 2) * 1.7); return { turn: Math.cos(Math.PI * (k + e)), y: Math.sin(Math.PI * Math.min(1, (b % 2) * 1.7)) * 0.07 }; },   // turn on the spot
];
const wave = (b: number, len: number) => Math.sin((Math.PI * 2 * b) / len);
const [BOUNCE, SIDE, BANG, SHIMMY, JUMP, TURN] = MOVES;
// the ocarina: slow and light, as if on water
const SWAY = (b: number): Step => ({ x: wave(b, 4) * 0.09, y: Math.abs(wave(b, 4)) * 0.03, r: wave(b, 4) * 11 });
const FLOAT = (b: number): Step => ({ x: wave(b, 8) * 0.05, y: 0.05 + wave(b, 4) * 0.06, r: wave(b + 1, 8) * 6 });
const PIPE = (b: number): Step => ({ r: wave(b, 4) * 7 + wave(b, 0.5) * 1.2, y: Math.max(0, wave(b, 2)) * 0.05, h: 1 + wave(b, 2) * 0.03 });   // the one with the flute plays along
// the night: they are played by the violin. A lean lands on every note it presses, they rise with the tune, and
// when it falls silent they hold still (violin.ts, measured from the recording)
const soft = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
const along = (list: number[], b: number) => { const p = (b * 2) % list.length, i = Math.floor(p); return (list[i] + (list[(i + 1) % list.length] - list[i]) * soft(p - i)) / 99; };
const violin = (beatNow: number) => {
  const b = ((beatNow % 96) + 96) % 96, n = ACCENTS.length; let i = n - 1;
  while (i >= 0 && ACCENTS[i] > b) i--;
  const from = i < 0 ? ACCENTS[n - 1] - 96 : ACCENTS[i], to = i === n - 1 ? ACCENTS[0] + 96 : ACCENTS[i + 1], q = (b - from) / (to - from), s = i % 2 ? 1 : -1, slow = Math.floor((i + 2) / 2) % 2 ? 1 : -1;
  // q: how far from one pressed note to the next. side: over on one side at each note. half: the same, every second note
  return { side: s * Math.cos(Math.PI * q), half: slow * (i % 2 ? Math.cos(Math.PI * soft(q)) : 1), press: ((1 + Math.cos(2 * Math.PI * q)) / 2) ** 2, loud: along(LOUD, b), tune: along(TUNE, b) };
};
const BOW = (b: number): Step => { const v = violin(b); return { x: v.side * 0.075 * v.loud, r: v.side * 9 * v.loud, y: v.tune * 0.09 * v.loud, h: 1 - v.press * 0.045 * v.loud }; };
const SWOON = (b: number): Step => { const v = violin(b); return { x: v.half * 0.05 * v.loud, r: v.half * 13 * v.loud, y: (v.tune * 0.07 + (1 - v.press) * 0.025) * v.loud }; };
const SOAR = (b: number): Step => { const v = violin(b); return { r: v.side * 5 * v.loud, y: v.tune * 0.17 * v.loud, h: 1 + (v.tune * 0.05 - v.press * 0.07) * v.loud }; };
// the bells: small quick shakes on top of every jump
const JINGLE = (b: number): Step => { const m = BOUNCE(b); return { ...m, r: (m.r ?? 0) * 0.6 + wave(b, 0.25) * 2.4 }; };

/** first: the beat the first one lands on. every: beats from one visit to the next. rise: beats it takes to come up, slowly if more than one. moves: danced in turn. sign: what the one with the card does. dance: who and where */
type Show = { first: number; every: number; rise: number; moves: ((b: number) => Step)[]; sign: ((b: number) => Step)[]; dance: typeof DANCE };
const SHOW: Record<ThemeId, Show> = {
  volt: { first: 4, every: 12, rise: 0.5, moves: MOVES, sign: [BOUNCE, JUMP], dance: DANCE },
  temple: { first: 4, every: 16, rise: 0.5, moves: [SWAY, FLOAT, PIPE, TURN], sign: [FLOAT, SWAY], dance: [[[3, "right"]], [[0, "left"]], [[2, "sign"]], [[1, "right"]], [[3, "left"]], [[0, "left"], [1, "right"]]] },
  rain: { first: 7, every: 16, rise: 2, moves: [BOW, SOAR, SWOON, BOW, SOAR, SWOON], sign: [BOW, SOAR], dance: [[[0, "left"]], [[1, "right"]], [[2, "sign"]], [[3, "left"]], [[1, "left"]], [[0, "right"]]] },
  xmas: { first: 4, every: 12, rise: 0.5, moves: [JINGLE, JUMP, SHIMMY, SIDE, BANG], sign: [JINGLE, JUMP], dance: [[[0, "left"], [1, "right"]], [[3, "right"]], [[2, "sign"]], [[1, "left"]], [[3, "left"], [0, "right"]], [[1, "right"]]] },
};
// one move turns into the next, it never jumps there
const blend = (a: Step, b: Step, k: number): Step => { const m = (p: number, q: number) => p + (q - p) * k; return { x: m(a.x ?? 0, b.x ?? 0), y: m(a.y ?? 0, b.y ?? 0), r: m(a.r ?? 0, b.r ?? 0), h: m(a.h ?? 1, b.h ?? 1), turn: a.turn === undefined && b.turn === undefined ? undefined : m(a.turn ?? 1, b.turn ?? 1) }; };
const back = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;   // comes up a little too far, then settles

export function Cats() {
  const { id } = useTheme(), on = useMusic(), box = useRef<HTMLDivElement>(null), asks = useAsk(() => scrollY < innerHeight * 0.5), asker = ASKER[id][0];

  useEffect(() => {
    if (!on && !asks) return;
    const cats = [...box.current!.children] as HTMLElement[], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, tight = innerWidth <= 760, nth = -1, quiet = false, lines: string[] = [];
    const { first: FIRST, every: EVERY, rise: RISE, moves, sign, dance } = SHOW[id];
    const t0 = performance.now(), write = (c: number, t: string) => { const e = cats[c].querySelector(".cat-says, .cat-sign")!; if (e.textContent !== t) e.textContent = t; };
    let w = 0, h = 0, tall = 0;   // measured once, not on every frame
    const size = () => { tight = innerWidth <= 760; w = box.current!.clientWidth; h = box.current!.clientHeight; tall = cats[0].clientHeight; };
    size(); const ro = new ResizeObserver(size); ro.observe(box.current!);
    const pose = (el: HTMLElement, s: Spot, k: number, m: Step, k2: number, says: boolean) => {
      if (still) { k = 1; m = {}; }   // no travel and no dance, it only fades
      const z = 0.72 + 0.28 * k2, me = tall;
      let x = (s.hx + (s.x - s.hx) * k) * w + (m.x ?? 0) * me * k2; const y = (s.hy + (s.y - s.hy) * k) * h - (m.y ?? 0) * me * k2;
      const a = ((s.r * k + (m.r ?? 0) * k2) * Math.PI) / 180, foot = me * z * FOOT[cats.indexOf(el)], dx = foot * Math.cos(a), dy = foot * Math.sin(a);
      x = s.x < 0.5 ? Math.max(x, (edge((y - dy) / h, 1) + 0.012) * w + dx) : Math.min(x, (edge((y + dy) / h, 2) - 0.012) * w - dx);
      el.style.visibility = "visible"; el.style.opacity = still ? String(k2) : "1"; el.dataset.side = s.x < 0.5 ? "l" : "r";
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) rotate(${(s.r * k + (m.r ?? 0) * k2).toFixed(2)}deg) scale(${z.toFixed(3)}, ${(z * (1 + ((m.h ?? 1) - 1) * k2)).toFixed(3)})`;
      const img = el.querySelector("img"); if (img) img.style.scale = m.turn === undefined ? "" : `${m.turn.toFixed(3)} 1`;
      el.classList.toggle("says", says && k2 > 0.95);
    };
    const hide = (el: HTMLElement) => { if (el.style.visibility !== "hidden") { el.style.visibility = "hidden"; el.classList.remove("says"); } };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (scrollY >= innerHeight) return;
      if (!on) {
        const t = (now - t0) / 1000, k = Math.min(1, t / 0.7) * Math.min(1, Math.max(0, (ASK_STAY / 1000 - 0.4 - t) / 0.4));
        write(asker, askWords(id));   // it tilts its head while it waits
        cats.forEach((el, n) => { if (n !== asker || k <= 0) hide(el); else pose(el, SPOT.left, t < 1 ? back(k) : k, { r: Math.sin(t * 2.2) * 4 }, k, true); });
        return;
      }
      // d: beats since it set out
      const b = beat(), n = Math.floor((b - FIRST + RISE) / EVERY), d = b - FIRST + RISE - n * EVERY, calm = RISE > 1, FALL = calm ? 1.6 : 0.35, cast = b < 0 || n < 0 || d > RISE + STAY + FALL ? [] : dance[n % dance.length];
      if (cast.length && n !== nth) {
        nth = n; quiet = n % 3 === 2;
        if (!quiet && cast[0][0] !== 2) { if (!lines.length) lines = mix(SAY[id].filter((l) => !tight || l.length < 12));   // a phone has room for the short ones
          write(cast[0][0], lines.pop()!); }
        if (cast[0][0] === 2) { const cards = id === "rain" ? SHORT : SIGN; write(2, cards[Math.floor(n / 2) % cards.length]); };
      }
      const up = Math.min(1, d / RISE), away = Math.max(0, (d - RISE - STAY) / FALL), k2 = calm ? soft(up) * (1 - soft(away)) : up * (1 - away);
      const way = calm ? k2 : away ? 1 - away * away : back(up);
      cats.forEach((el, c) => {
        const at = cast.findIndex(([who]) => who === c);
        if (at < 0) { hide(el); return; }
        // four beats of one dance, four of another; the one with the card keeps it in view
        const half = d > RISE + 4 ? 1 : 0, turn = soft((d - RISE - 3.6) / 0.8), pick = (h: number): ((b: number) => Step) => (c === 2 ? (q) => { const m = sign[h](q); return { ...m, x: (m.x ?? 0) * 0.3, y: (m.y ?? 0) * 0.25 }; } : moves[(n * 2 + h) % moves.length]), place = cast[at][1];
        pose(el, (tight && TIGHT[place]) || SPOT[place], way, turn <= 0 ? pick(0)(b) : turn >= 1 ? pick(1)(b) : blend(pick(0)(b), pick(1)(b), turn), k2, !at && !quiet && !half);
      });
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); cats.forEach(hide); };
  }, [on, asks, id, asker]);

  return (
    <div className={`hero-cats cats--${id}${on ? "" : " can-start"}`} ref={box} aria-hidden="true">
      {[0, 1, 2, 3].map((n) => (
        <div className={"cat cat--" + n} key={n} onClick={on ? undefined : toggleMusic}>
          {(on || (asks && n === asker)) && <img src={`/cats/${id}-${n}.webp`} alt="" width={512} height={512} draggable={false} />}
          {n === 2 ? <b className="cat-sign" /> : <span className="cat-says" />}
        </div>
      ))}
    </div>
  );
}
