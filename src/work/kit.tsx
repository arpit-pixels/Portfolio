// The scene kit every project page is built from. Nothing here re-renders
// while you scroll: scenes draw straight onto elements or a canvas, and only
// while they are on screen. No CSS filters, masks or blend modes anywhere.
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { PROJECTS } from "../sections/projects-data";
import { Arrow, Go } from "../router";
import { lite, PHONE, rests, tapped, TOUCH } from "../phone";
import { points, type Values } from "../gl";

export type Cloud = NonNullable<ReturnType<typeof points>>;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Writes a text only when it changed: writing it every frame makes the browser lay the page out again. */
export const say = (e: Element, s: string) => { if (e.textContent !== s) e.textContent = s; };

/** Runs fn every frame while the element is on screen, and `off` once when it leaves. */
export function useFrame(ref: RefObject<HTMLElement | null>, fn: (t: number, dt: number) => void, off?: () => void) {
  const f = useRef(fn), z = useRef(off);
  useEffect(() => { f.current = fn; z.current = off; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0, on = false, last = 0;
    const loop = (t: number) => { if (!on) return; f.current(t, Math.min(50, t - (last || t))); last = t; raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([en]) => {
      on = en.isIntersecting; cancelAnimationFrame(raf);
      if (on) { last = 0; raf = requestAnimationFrame(loop); } else z.current?.();
    });
    io.observe(el);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref]);
}

export type Ptr = { x: number; y: number; nx: number; ny: number; inside: boolean; down: boolean; clicks: number };
/** The pointer inside an element, kept in a ref. nx and ny run from -1 to 1. With `roam`, a touch
    screen moves it slowly by itself while no finger is down, so the scene plays without a mouse. */
export function usePointer(ref: RefObject<HTMLElement | null>, roam = false) {
  const p = useRef<Ptr>({ x: -999, y: -999, nx: 0, ny: 0, inside: false, down: false, clicks: 0 }), left = useRef(-9999);
  useFrame(ref, (t) => {
    if (!roam || !TOUCH || calm() || p.current.down || t - left.current < 1400) return;
    const o = p.current, w = ref.current!.clientWidth, h = ref.current!.clientHeight;
    o.nx = Math.sin(t / 2300) * 0.62; o.ny = -0.24 + Math.sin(t / 3100 + 1) * 0.4;
    const x = (o.nx / 2 + 0.5) * w, y = (o.ny / 2 + 0.5) * h, k = o.inside ? 0.06 : 1;   // from where the finger left it
    o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.inside = true;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), o = p.current;
      o.x = e.clientX - r.left; o.y = e.clientY - r.top;
      o.nx = (o.x / r.width - 0.5) * 2; o.ny = (o.y / r.height - 0.5) * 2; o.inside = true;
    };
    const down = (e: PointerEvent) => { move(e); p.current.down = true; if (e.pointerType === "mouse") p.current.clicks++; };
    const tap = (e: MouseEvent) => { if ((e as PointerEvent).pointerType !== "mouse") p.current.clicks++; };   // a finger that starts a scroll is not a tap
    const up = () => { if (p.current.down) left.current = performance.now(); p.current.down = false; };
    const out = () => { if (!roam || !TOUCH) p.current.inside = false; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down); el.addEventListener("click", tap); el.addEventListener("pointerleave", out);
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down); el.removeEventListener("click", tap); el.removeEventListener("pointerleave", out);
      window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
    };
  }, [ref]);
  return p;
}

/** A canvas that fits its box and draws every frame while on screen. With `only`, a picture that depends only
    on that value is drawn again only when it changes. */
export function Draw({ draw, only, className = "" }: { only?: () => number | string; draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), was = useRef<number | string | undefined>(undefined);
  useFrame(ref, (t, dt) => {
    const el = ref.current!, d = Math.min(PHONE ? 2 : 1.5, window.devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); was.current = undefined; }
    if (only) { const k = only(); if (k === was.current) return; was.current = k; }
    const c = el.getContext("2d")!;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    draw(c, w, h, t, dt);
  });
  return <canvas ref={ref} className={"fill " + className} aria-hidden="true" />;
}

/** A cloud of points on the graphics chip, for scenes with thousands of moving marks (see gl.ts).
    `make` gives the points for this size once `src` is in; `each` gives the shader its numbers. */
export function Dots({ src, vert, frag, make, each, className = "" }: { src?: string; vert: string; frag: string; make: (g: Cloud, w: number, h: number, d: number, im?: HTMLImageElement) => void; each: (w: number, h: number, t: number, d: number) => Values; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), s = useRef<{ g?: Cloud | null; im?: HTMLImageElement; size: string }>({ size: "" });
  useEffect(() => {
    const o = s.current, cv = ref.current!; o.size = ""; o.g = points(cv, vert, frag); if (src) { const im = new Image(); im.onload = () => { o.im = im; }; im.src = src; }
    const g = o.g; return () => { setTimeout(() => { if (!cv.isConnected) g?.end(); }); };
  }, [src, vert, frag]);
  useFrame(ref, (t) => {
    const el = ref.current!, o = s.current, d = Math.min(PHONE ? 2 : 1.5, window.devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
    if (!o.g || !w || !h || (src && !o.im)) return;
    if (o.size !== w + "x" + h) { o.size = w + "x" + h; el.width = Math.round(w * d); el.height = Math.round(h * d); make(o.g, w, h, d, o.im); }
    o.g.draw({ size: [w, h], d, t, ...each(w, h, t, d) });
  });
  return <canvas ref={ref} className={"fill " + className} aria-hidden="true" />;
}

/** A scene that holds the screen while you scroll through it. draw gets 0..1.
    It follows the scroll closely and by the clock, so it feels the same at 60 and at 240 pictures a
    second, and it is finished a little before the page lets go of it. With `pass`, a phone does not hold it:
    a low picture would stand in an empty screen there, so it plays while it travels up to the middle. */
export function Pin({ h = 300, draw, className = "", pass, children }: { h?: number; pass?: boolean; draw?: (p: number, stage: HTMLElement, t: number) => void; className?: string; children: ReactNode }) {
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), s = useRef(-1);
  const free = pass && PHONE;
  useEffect(() => rests(track.current), []);
  useFrame(track, (t, dt) => {
    const el = track.current!, vh = window.innerHeight, room = (el.offsetHeight - vh) * 0.94, b = el.getBoundingClientRect();
    const goal = free ? clamp((0.95 - (b.top + b.height / 2) / vh) / 0.48) : room <= 0 ? 1 : clamp(-b.top / room);
    s.current = s.current < 0 || calm() || Math.abs(goal - s.current) < 0.0002 ? goal : s.current + (goal - s.current) * (1 - Math.exp(-(dt || 8) / (TOUCH ? 28 : 55)));
    draw?.(s.current, stage.current!, t);
  });
  return (
    <section ref={track} className={"pin " + (free ? "pin--pass " : "") + className} style={{ height: free ? undefined : `${h}vh` }}>
      <div ref={stage} className="pin-stage">{children}</div>
    </section>
  );
}

/** One short line inside a moving world: pictures drift past it, or a film
    fills the screen behind it. *Starred* words go volt. */
export function Say({ children, h = 230, imgs = [], film, r = "3 / 4" }: { children: string; h?: number; imgs?: string[]; film?: string; r?: string }) {
  const words = children.split(" ");
  return (
    <Pin h={h} className={"say" + (film ? " say--film" : "")} draw={(p, st, t) => {
      const n = seg(p, 0.02, 0.6) * words.length, vh = window.innerHeight;
      st.querySelectorAll<HTMLElement>("[data-w]").forEach((w, k) => { w.style.opacity = String(0.16 + 0.84 * clamp(n - k)); });
      st.querySelectorAll<HTMLElement>("[data-drift]").forEach((e, k) => {
        const z = PHONE ? 0.6 + rnd(k + 2) * 0.4 : 0.55 + rnd(k + 2) * 0.75, y = ((rnd(k + 8) * 1.7 + 0.2 - p * 1.25 * z) % 1.7 + 1.7) % 1.7 - 0.35;
        const out = y > 1.05 || (y < 0 && y * vh + e.offsetHeight * 1.6 < 0); e.style.visibility = out ? "hidden" : "visible"; if (out) return;
        // a phone has no room beside the words: a picture fades before it reaches them and comes back after
        if (PHONE) e.style.opacity = String(seg(Math.abs(y + e.offsetHeight / 2 / vh - 0.5), 0.17, 0.26));
        e.style.transform = `translate3d(0,${(y * vh).toFixed(1)}px,0) rotate(${((rnd(k + 4) - 0.5) * 16 + Math.sin(t / 2600 + k) * 2).toFixed(2)}deg) scale(${z})`;
      });
      const v = st.querySelector<HTMLElement>(".say-film"); if (v) v.style.transform = `scale(${PHONE ? 1 : 1.18 - p * 0.18})`;
    }}>
      {film && <Film src={film} className="say-film" />}
      {imgs.map((s, k) => <img key={k} data-drift src={s} alt="" loading="lazy" style={{ left: PHONE ? `${k % 2 ? 56 + rnd(k) * 15 : 8 + rnd(k) * 15}%` : `${k % 2 ? 80 + rnd(k) * 10 : rnd(k) * 9 - 5}%`, aspectRatio: r, zIndex: k % 3 }} />)}
      <p>{words.map((w, k) => <span key={k} data-w className={w.startsWith("*") ? "volt" : ""}>{w.replace(/\*/g, "")} </span>)}</p>
    </Pin>
  );
}

/** Fly forward through pictures hanging in space. */
export function Fly({ items, h = 460, title }: { items: { src: string; w?: number; r?: string; video?: boolean }[]; h?: number; title?: ReactNode }) {
  const D = 400, last = (items.length - 1) * D;
  return (
    <Pin h={h} className="fly" draw={(p, st, t) => {
      const vw = window.innerWidth, vh = window.innerHeight, cam = mix(-520, last, smooth(seg(p, 0, 0.94)));
      st.querySelectorAll<HTMLElement>("[data-fly]").forEach((el, k) => {
        const d = k * D - cam, s = 1000 / Math.max(120, 1000 + d);
        if (d < -760 || d > 4200) { el.style.visibility = "hidden"; return; }
        const a = k * 2.4, c = k === items.length - 1 ? clamp(d / 900) : 1, x = Math.cos(a) * (PHONE ? 0.22 : 0.31) * vw * s * c, y = Math.sin(a) * 0.23 * vh * s * c + Math.sin(t / 1500 + k) * 8 * s;
        el.style.visibility = "visible"; el.style.zIndex = String(5000 - Math.round(d));
        el.style.opacity = String(clamp(PHONE ? 1 + (d + 60) / 300 : d < -250 ? 1 + (d + 250) / 420 : 1) * clamp(1 - (d - 1200) / 2800));
        el.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) scale(${s})`;
      });
      const h2 = st.querySelector<HTMLElement>(".fly-title");
      if (h2) { h2.style.opacity = String(1 - seg(p, 0.03, 0.14)); h2.style.transform = `translate(-50%,-50%) scale(${1 + p * 5})`; }
    }}>
      {title && <h2 className="fly-title big">{title}</h2>}
      {items.map((it, k) => {
        const st = { width: `min(${it.w ?? 26}rem, ${PHONE ? 46 : 60}vw)`, aspectRatio: it.r ?? "16 / 10" } as CSSProperties;
        return it.video
          ? <Film key={k} src={it.src} fly style={st} />
          : <img key={k} data-fly src={it.src} alt="" loading="lazy" style={st} />;
      })}
    </Pin>
  );
}

/** A muted loop that plays only while it is on screen (`led`: its scene starts it instead). */
export function Film({ src, poster, style, className, fly, led }: { src: string; poster?: string; style?: CSSProperties; className?: string; fly?: boolean; led?: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => { if (!en.isIntersecting) el.pause(); else if (!led && !calm()) el.play().catch(() => {}); });
    io.observe(el);
    return () => io.disconnect();
  }, [led]);
  return <video ref={v} data-fly={fly ? "" : undefined} src={lite(src)} poster={poster ?? lite(src.replace(".mp4", ".jpg"))} muted loop playsInline preload="none" style={style} className={className} />;
}

/** The first screen: the thing you can play with, a title over it, one hint. */
export type Out = [string, string];
/** The main way out of a page, big and where the eye already is; the second one stands beside it. */
export const Leave = ({ link, more }: { link?: Out; more?: Out }) => (link || more ? <div className="open-go">{link && (link[1][0] === "#" ? <Go className="btn btn-volt btn-live" to={link[1]}>{link[0]} <Arrow to="down" /></Go> : <a className="btn btn-volt btn-live" href={link[1]} target="_blank" rel="noreferrer">{link[0]} <Arrow /></a>)}{more && <a className="btn btn-ghost" href={more[1]} target="_blank" rel="noreferrer">{more[0]}</a>}</div> : null);

export function Open({ title, hint, children, className = "", stage, link, more }: { title: ReactNode; hint: string; children: ReactNode; className?: string; stage?: RefObject<HTMLElement | null>; link?: Out; more?: Out }) {
  return (
    <section ref={stage} className={"open " + className}>
      {children}
      <div className="open-copy"><h1>{title}</h1><p>{tapped(hint)}</p><Leave link={link} more={more} /></div>
    </section>
  );
}

/** The way out: who did what, the live link, then a door into the next project. */
export function End({ id, role, link, more }: { id: string; role: string; link?: [string, string]; more?: [string, string] }) {
  const i = PROJECTS.findIndex((p) => p.id === id), n = PROJECTS[(i + 1) % PROJECTS.length];
  return (
    <>
      <section className="end wrap">
        <p data-rise>{role}</p>
        {(link || more) && <div data-rise><Leave link={link} more={more} /></div>}
      </section>
      <Go className="door" to={`/work/${n.id}`}>
        {n.image ? <img src={lite(n.image)} alt="" loading="lazy" /> : <span className="door-fan" aria-hidden="true">{n.fan?.slice(0, 5).map((f) => <img key={f} src={f} alt="" loading="lazy" />)}</span>}
        <span className="door-in"><em>Next</em><strong className="big">{n.name}</strong></span>
      </Go>
    </>
  );
}
