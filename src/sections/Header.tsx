import { useEffect, useRef, useState } from "react";
import { Sound } from "../theme/Sound";
import { Themes } from "../theme/Themes";
import { Go } from "../router";

const NAV = [["Work", "/#work"], ["Videos", "/#videos"], ["Certificates", "/#certificates"], ["Voices", "/#voices"]];

export function Header({ always = false }: { always?: boolean }) {
  const [solid, setSolid] = useState(false), [open, setOpen] = useState(false), burger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // the phone menu holds the page still; Escape, or turning the phone wide, closes it
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement, wide = matchMedia("(min-width: 761px)");
    const shut = () => setOpen(false), key = (e: KeyboardEvent) => { if (e.key === "Escape") { shut(); burger.current?.focus(); } };
    root.style.overflow = "hidden";
    document.addEventListener("keydown", key); wide.addEventListener("change", shut);
    return () => { root.style.overflow = ""; document.removeEventListener("keydown", key); wide.removeEventListener("change", shut); };
  }, [open]);
  // the page is let go before the link moves it
  const pick = () => { document.documentElement.style.overflow = ""; setOpen(false); };
  return (
    <header className={"hdr" + (solid || always ? " is-solid" : "") + (open ? " menu-open" : "")}>
      <div className="wrap hdr-in">
        <Go className="hdr-logo" to="/#top" aria-label="Arpit Yadav, home" onClickCapture={pick}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6c.55 0 .88.55 1.08 2.1.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22.2-1.55.53-2.1 1.08-2.1Z" /></svg>
          Arpit Yadav
        </Go>
        <nav className="hdr-nav">{NAV.map(([n, h]) => <Go key={n} to={h}>{n}</Go>)}</nav>
        <Go className="btn btn-volt hdr-cta" to="/#contact">Get in touch</Go>
        <div className="hdr-play"><div className="dock"><Themes /><Sound /></div></div>
        <button ref={burger} type="button" className="hdr-menu" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Menu"} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <nav className="menu" id="menu" aria-label="Menu">
        {NAV.map(([n, h]) => <Go key={n} to={h} onClickCapture={pick}>{n}</Go>)}
        <Go className="btn btn-volt" to="/#contact" onClickCapture={pick}>Get in touch</Go>
      </nav>
      <span className="hdr-orn" aria-hidden="true" />
    </header>
  );
}
