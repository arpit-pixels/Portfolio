import { Fragment, useEffect, useRef, useState } from "react";
import { PROJECTS, type Project } from "./projects-data";
import { Arrow, Go } from "../router";
import { lite, PHONE } from "../phone";
import { Swipe } from "./Swipe";


function Tile({ p, i }: { p: Project; i: number }) {
    const vid = useRef<HTMLVideoElement>(null);

  // films play only while their tile is on screen
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // the volt light follows the pointer across the tile
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const media = p.video || p.image || p.fan;
  const body = (
    <>
      {media && (
        <div className="tile-media" style={{ ["--at" as string]: p.at }}>
          {p.fan
            ? <div className="tile-fan">{p.fan.map((f, k) => <img key={f} src={f} alt="" loading="lazy" style={{ ["--k" as string]: k - (p.fan!.length - 1) / 2 }} />)}</div>
            : p.video
            ? <video ref={vid} src={lite(p.video)} poster={p.image && lite(p.image)} muted loop playsInline preload="none" />
            : <img src={lite(p.image!)} alt="" loading="lazy" />}
        </div>
      )}
      <div className="tile-text">
        <div className="tile-top">
          <h3 className="tile-name">{p.name}</h3>
          <span className="tile-go" aria-hidden="true"><Arrow to="next" /></span>
        </div>
        <p className="tile-line">{p.line}</p>
        <p className="tile-meta">{p.kind}{p.year ? `, ${p.year}` : ""}</p>
        {p.stat && <p className="tile-stat"><b>{p.stat[0]}</b><span>{p.stat[1]}</span></p>}
      </div>
    </>
  );
  const cls = `tile tile--${p.size}`;
  const style = { ["--d" as string]: i % 4 };
  return <Go className={cls} style={style} to={`/work/${p.id}`} onPointerMove={onMove} data-kind={p.group} data-rise>{body}</Go>;
}

// on a phone the grid is one row to swipe, one group at a time; wider screens show the three, one after the other
let kept = "blue";   // coming back from a project lands on the same half
const GROUPS = [
  { id: "blue", tab: "AI products", title: "AI products,", tone: "end to end.", note: "onBlue and BlueAI: the platform, the websites and the desktop app, in one design language." },
  { id: "products", tab: "Products", title: "Products I", tone: "designed.", note: "Products and websites, live and clickable. Step into any of them." },
  { id: "agents", tab: "AI agents", title: "Agents I", tone: "built.", note: "They design, write, edit and post. Some of them while I sleep." },
];

export function Projects() {
  const row = useRef<HTMLDivElement>(null), [kind, setKind] = useState(kept);
  const pick = (k: string) => { kept = k; setKind(k); row.current?.scrollTo({ left: 0, behavior: "instant" }); };
  if (!PHONE) return (
    <section className="sec work" id="work">
      <div className="wrap">
        {GROUPS.map((g, k) => (
          <Fragment key={g.id}>
            <div className={k ? "sec-head work-two" : "sec-head"}>
              <h2 className="sec-title" data-rise>{g.title} <span className="tone">{g.tone}</span></h2>
              <p className="sec-note" data-rise>{g.note}</p>
            </div>
            <div className="bento">{PROJECTS.filter((p) => p.group === g.id).map((p, i) => <Tile key={p.id} p={p} i={i} />)}</div>
          </Fragment>
        ))}
      </div>
    </section>
  );
  return (
    <section className="sec work" id="work">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title" data-rise>Everything I have <span className="tone">shipped.</span></h2>
          <p className="sec-note" data-rise>Products, websites, agents and the systems that make videos while I sleep. Step into any of them.</p>
        </div>
        <div className="kinds" role="group" aria-label="Show">{GROUPS.map(({ id: k, tab }) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => pick(k)}>{tab}</button>)}</div>
        <div className="bento" ref={row} data-show={kind}>
          {PROJECTS.map((p, i) => <Tile key={p.id} p={p} i={i} />)}
        </div>
      </div>
      <Swipe row={row} on={kind} />
    </section>
  );
}
