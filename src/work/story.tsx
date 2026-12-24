// The parts that tell a project's story between its scenes: what it was, what
// I did, the work itself at full size, and what came of it. Plain scrolling.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import SIZES from "./pics.json";
import { Arrow } from "../router";
import { PHONE, rests } from "../phone";
import { clamp, Film, useFrame, usePointer } from "./kit";

// sizes a page keeps for itself sit in work/pics/<page>.json
const OWN = import.meta.glob<Record<string, [number, number, number]>>("./pics/*.json", { eager: true, import: "default" });
const size: Record<string, [number, number, number]> = Object.assign({}, SIZES as unknown as Record<string, [number, number, number]>, ...Object.values(OWN));

/** A picture from public/c (tools/story-pics.py): sharp on a big screen, small on a phone. */
export function Img({ n, alt = "", className, style, wide }: { n: string; alt?: string; className?: string; style?: CSSProperties; wide?: string }) {
  const [w, h, s] = size[n];
  return <img className={className} style={style} src={`/c/${n}.webp`} srcSet={s ? `/c/${n}-s.webp ${s}w, /c/${n}.webp ${w}w` : undefined} sizes={s ? wide ?? "(max-width: 760px) 92vw, 60vw" : undefined} width={w} height={h} alt={alt} loading="lazy" decoding="async" />;
}

/** What it was and what I did, then the facts, straight after the first scene. */
export function Intro({ children, facts, link, more }: { children: ReactNode; facts: [string, string][]; link?: [string, string]; more?: [string, string] }) {
  return (
    <section className="intro wrap">
      <p className="intro-lead" data-rise>{children}</p>
      <dl className="facts" data-rise>{facts.map(([v, c]) => <div key={c}><dd>{v}</dd><dt>{c}</dt></div>)}</dl>
      {(link || more) && <p className="intro-go" data-rise>
        {link && <a className="btn btn-volt" href={link[1]} target="_blank" rel="noreferrer">{link[0]} <Arrow /></a>}
        {more && <a className="btn btn-ghost" href={more[1]} target="_blank" rel="noreferrer">{more[0]}</a>}
      </p>}
    </section>
  );
}

/** One chapter: a heading, a sentence or two, then the work. `side` stands the words beside it. */
export function Part({ title, text, children, side, flip, className = "" }: { title: ReactNode; text?: ReactNode; children?: ReactNode; side?: boolean; flip?: boolean; className?: string }) {
  return (
    <section className={`part wrap${side ? " part--side" : ""}${flip ? " part--flip" : ""} ${className}`}>
      <div className="part-head" data-rise><h2>{title}</h2>{text && <p>{text}</p>}</div>
      {children && <div className="part-body">{children}</div>}
    </section>
  );
}

/** One piece of work with its caption under it. `s` is its width out of twelve columns. */
/** The picture's own shape, so a frame never closes to nothing around it. */
const shape = (n?: string) => { const p = n && (SIZES as unknown as Record<string, number[]>)[n]; return p ? `${p[0]} / ${p[1]}` : undefined; };
export function Pic({ n, film, alt = "", s = 12, r, note, at, pat, half, full, kind = "", d }: { n?: string; film?: string; alt?: string; s?: number; r?: string; note?: ReactNode; at?: string; pat?: string; half?: boolean; full?: boolean; kind?: "" | "site" | "phone" | "bare"; d?: number }) {
  return (
    <figure className={`pic${half ? " half" : ""}${full ? " full" : ""} ${kind && "pic--" + kind}`} data-rise style={{ "--s": s, "--d": d ?? 0 } as CSSProperties}>
      <div className="pic-in" style={{ aspectRatio: r ?? shape(n), "--at": at, "--pat": pat } as CSSProperties}>
        {film ? <Film src={film} /> : <Img n={n!} alt={alt} wide={`(max-width: 760px) ${kind === "phone" ? 92 : 150}vw, ${Math.round(s * 6.4)}vw`} />}
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
export const Grid = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={"grid12 " + className}>{children}</div>;

/** A film or a picture from edge to edge. */
export function Wide({ n, film, note, r, at, pat }: { n?: string; film?: string; note?: ReactNode; r?: string; at?: string; pat?: string }) {
  return <figure className={`wide${pat ? " tall" : ""}`} data-rise><div style={{ aspectRatio: r ?? "16 / 10", "--at": at, "--pat": pat } as CSSProperties}>{film ? <Film src={film} /> : <Img n={n!} wide="(max-width: 760px) 150vw, 80vw" />}</div>{note && <figcaption>{note}</figcaption>}</figure>;
}

/** Three phones standing together. */
export function Phones({ n, alt = "" }: { n: string[]; alt?: string }) {
  return <div className="trio">{n.map((p, i) => <div key={p} className="trio-one" data-rise style={{ "--d": i * 1.5 } as CSSProperties}><Img n={p} alt={i ? "" : alt} wide="(max-width: 760px) 62vw, 24vw" /></div>)}</div>;
}

/** Numbers that say whether it worked, each with what it counts. */
export const Proof = ({ items }: { items: [string, string][] }) => <dl className="proof wrap" data-rise>{items.map(([v, c]) => <div key={c}><dd>{v}</dd><dt>{c}</dt></div>)}</dl>;

/** A whole long page that slides through its window as you scroll past. */
export function Glide({ n, alt = "", r = "16 / 10", s = 12, note, tall = 1 }: { n: string; alt?: string; r?: string; s?: number; note?: ReactNode; tall?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useFrame(box, () => {
    const el = box.current!, im = el.firstElementChild as HTMLElement, b = el.getBoundingClientRect(), vh = window.innerHeight;
    const p = clamp((vh * 0.72 - b.top) / (vh * 0.72 + b.height * 0.35));
    im.style.transform = `translate3d(0,${(-p * tall * (im.offsetHeight - b.height)).toFixed(1)}px,0)`;
  });
  return <figure className="pic pic--site" data-rise style={{ "--s": s } as CSSProperties}><div className="pic-in glide" ref={box} style={{ aspectRatio: r }}><Img n={n} alt={alt} wide={`(max-width: 760px) 92vw, ${Math.round(s * 6.4)}vw`} /></div>{note && <figcaption>{note}</figcaption>}</figure>;
}

/** Before and after under one handle. Drag it, or use the arrow keys. */
export function Compare({ a, b, r = "16 / 10", says = ["Before", "After"], start = 50 }: { a: string; b: string; r?: string; says?: [string, string]; start?: number }) {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box), at = useRef(start), [v, setV] = useState(start), held = useRef(false);
  useFrame(box, () => {
    const p = ptr.current; if (!p.down) { held.current = false; return; }
    held.current = true; const x = Math.round(clamp(p.x / box.current!.clientWidth, 0.03, 0.97) * 1000) / 10;
    if (x !== at.current) { at.current = x; setV(x); }
  });
  return (
    <div className="cmp" ref={box} style={{ aspectRatio: r, "--v": `${v}%` } as CSSProperties} data-rise>
      <Img n={b} alt={says[1]} wide="(max-width: 760px) 150vw, 92vw" /><div className="cmp-a"><div><Img n={a} alt={says[0]} wide="(max-width: 760px) 150vw, 92vw" /></div></div>
      <span className="cmp-l" style={{ opacity: v < 14 ? 0 : 1 }}>{says[0]}</span><span className="cmp-r" style={{ opacity: v > 86 ? 0 : 1 }}>{says[1]}</span>
      <i /><input type="range" min={3} max={97} value={Math.round(v)} aria-label={`Slide between ${says[0]} and ${says[1]}`} onChange={(e) => { if (!held.current) { at.current = +e.target.value; setV(+e.target.value); } }} />
    </div>
  );
}

/** A row that runs past the edge: arrows and drag on a computer, a swipe on a phone. */
export function Row({ children, w = "24rem" }: { children: ReactNode; w?: string }) {
  const el = useRef<HTMLDivElement>(null), go = (d: number) => el.current!.scrollBy({ left: d * el.current!.clientWidth * 0.7, behavior: "smooth" });
  return <div className="row" data-rise style={{ "--w": w } as CSSProperties}><div className="row-in" ref={el}>{children}</div>{!PHONE && <div className="row-go"><button onClick={() => go(-1)} aria-label="Back"><Arrow /></button><button onClick={() => go(1)} aria-label="More"><Arrow /></button></div>}</div>;
}

/** Decisions or steps: a short heading and one line each. */
export const List = ({ items }: { items: [ReactNode, ReactNode][] }) => <ol className="says">{items.map(([h, t], i) => <li key={i} data-rise style={{ "--d": i } as CSSProperties}><h3>{h}</h3><p>{t}</p></li>)}</ol>;

/** What somebody said about it. */
export const Quote = ({ children, who }: { children: ReactNode; who: string }) => <blockquote className="quote wrap" data-rise><p>{children}</p><cite>{who}</cite></blockquote>;

/** Long strips of work drifting past each other. */
export const Drift = ({ n, w = "104vw" }: { n: string[]; w?: string }) => <div ref={rests} className="wall-u" aria-hidden="true" style={{ "--ww": w } as CSSProperties}>{n.map((k) => <div key={k}><Img n={k} wide="170vw" /><Img n={k} wide="170vw" /></div>)}</div>;
