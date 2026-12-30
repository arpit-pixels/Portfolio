// A tiny router: the homepage and /work/<id>. A page's code loads before the
// switch, so one screen fades into the next with nothing blank in between.
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { visit } from "./visit";

type Page = ComponentType;
// All pages come with the site itself (about 65 KB more). They used to be fetched one by one, and a phone that asked for
// one at the wrong moment, or from a tab older than the last update, landed on the hero. Twice. Never fetch them apart again.
const files = import.meta.glob<{ default: Page }>("./work/pages/*.tsx", { eager: true });
const cache = new Map(Object.entries(files).filter(([, m]) => m.default).map(([f, m]) => [f.slice(13, -4), m.default] as const));
const idOf = (path: string) => /^\/work\/([\w-]+)/.exec(path)?.[1] ?? "";

const Ctx = createContext<(to: string) => void>(() => {});
let homeY = 0, here = "";   // here: the page on screen

export function Router({ home: Home }: { home: Page }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const first = idOf(location.pathname);
    here = first; setId(cache.has(first) ? first : ""); visit(location.pathname);
    // a plain #link on this page fires popstate too: the browser is already scrolling there, so leave it alone
    const back = () => { if (idOf(location.pathname) !== here) show(location.pathname, "", true); };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  function show(path: string, hash: string, back = false) {
    const next = idOf(path);
    here = next; visit(path);
    const set = () => {
      flushSync(() => setId(cache.has(next) ? next : ""));
      const el = hash ? document.querySelector<HTMLElement>(hash) : null;
      const land = () => window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : !next && back ? homeY : 0, behavior: "instant" });
      land(); requestAnimationFrame(land);   // twice: a scroll still gliding on the old page would carry on into this one
    };
    if (document.startViewTransition) document.startViewTransition(set); else set();
  }
  const go = (to: string) => {
    const u = new URL(to, location.href);
    if (u.pathname === location.pathname) { document.querySelector(u.hash || "body")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (!idOf(location.pathname)) homeY = window.scrollY;
    history.pushState(null, "", u.pathname + u.hash);
    show(u.pathname, u.hash);
  };
  if (id === null) return null;
  const Page = id ? cache.get(id)! : Home;
  return <Ctx.Provider value={go}><Page key={id} /></Ctx.Provider>;
}

/** An internal link. */
export function Go({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useContext(Ctx);
  return <a {...rest} href={to}
    onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }} />;
}

// where a press leads: out = another site, next = another page here, down = further down this page
const WAY = { out: "M4.5 11.5 11.5 4.5M5.5 4.5h6v6", next: "M3 8h10M8.75 3.75 13 8l-4.25 4.25", down: "M8 3v10M3.75 8.75 8 13l4.25-4.25" };
export const Arrow = ({ to = "out" }: { to?: keyof typeof WAY }) => (
  <svg className={`way-${to}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={WAY[to]} />
  </svg>
);
