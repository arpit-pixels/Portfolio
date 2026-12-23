import { Arrow, Go } from "../router";
import { Resume } from "./Resume";
import { Night } from "./Night";

const MAIL = "arpit.uxdesign@gmail.com";
const LINKS = [
  ["LinkedIn", "https://www.linkedin.com/in/arpit-yadav-1185ba135/"],
  ["GitHub", "https://github.com/arpityadav-bst"],
  ["YouTube", "https://youtube.com/@gamerappy"],
];

export function Closing() {
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <section className="sec closing" id="contact">
      <div className="wrap">
        <div className="closing-card" onPointerMove={onMove} data-rise>
          <i className="closing-rim" aria-hidden="true" />
          <h2 className="closing-title">One designer did all of this.<br />Imagine what your team gets <span className="tone">next.</span></h2>
          <div className="closing-actions">
            <a className="btn btn-volt" href={`mailto:${MAIL}`}>{MAIL} <Arrow /></a>
            <a className="btn btn-ghost" href={LINKS[0][1]} target="_blank" rel="noreferrer">LinkedIn</a>
            <Resume className="btn btn-ghost" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p className="foot-note">Designed and built by Arpit Yadav, with Claude Code. Gurugram, India.</p>
        <nav className="foot-links">
          <a href={`mailto:${MAIL}`}>Email</a>
          {LINKS.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noreferrer">{n}</a>)}
          <Resume />
          <Go to="/#top">Home</Go>
        </nav>
      </div>
      <div className="foot-word" aria-hidden="true">Arpit Yadav</div>
      <Night mail={MAIL} />
    </footer>
  );
}
