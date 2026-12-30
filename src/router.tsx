// A tiny router: the homepage and /work/<id>. A page's code loads before the
// switch, so one screen fades into the next with nothing blank in between.
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { visit } from "./visit";

type Page = ComponentType;
const files = import.meta.glob<{ default: Page }>("./work/pages/*.tsx");
const cache = new Map<string, Page>();
const idOf = (path: string) => /^\/work\/([\w-]+)/.exec(path)?.[1] ?? "";
async function load(id: string) {
  if (!id || cache.has(id)) return;
  const f = files[`./work/pages/${id}.tsx`];
  // a tab left open while the site was updated asks for files that are gone: `show` then loads the page afresh
  if (f) await f().then((m) => { cache.set(id, m.default); }, () => {});
}
const lost = (id: string) => !!id && !cache.has(id) && `./work/pages/${id}.tsx` in files;

const Ctx = createContext<(to: string) => void>(() => {});
let homeY = 0, here = "";   // here: the page on screen

export function Router({ home: Home }: { home: Page }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const first = idOf(location.pathname);
    load(first).then(() => { here = first; setId(cache.has(first) ? first : ""); visit(location.pathname); });
    // a plain #link on this page fires popstate too: the browser is already scrolling there, so leave it alone
    const back = () => { if (idOf(location.pathname) !== here) show(location.pathname, "", true); };
    window.addEventListener("popstate", back);
    // every page is a few KB: fetch them all at once, ahead of the films, so a click never waits
    const all = setTimeout(() => { Object.keys(files).forEach((f) => load(f.slice(13, -4))); }, 300);
    return () => { window.removeEventListener("popstate", back); clearTimeout(all); };
  }, []);

  async function show(path: string, hash: string, back = false) {
    const next = idOf(path);
    await load(next);
    if (lost(next)) { location.reload(); return; }
    here = next; visit(path);
    const set = () => {
      flushSync(() => setId(cache.has(next) ? next : ""));
      const el = hash ? document.querySelector<HTMLElement>(hash) : null;
      const land = () => window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : !next && back ? homeY : 0, behavior: "instant" });
      land(); requestAnimationFrame(land);   // twice: a scroll still gliding on the old page would carry on into this one
    };
    if (document.startViewTransition) document.startViewTransition(set); else set();
  }
  const go = async (to: string) => {
    const u = new URL(to, location.href);
    if (u.pathname === location.pathname) { document.querySelector(u.hash || "body")?.scrollIntoView({ behavior: "smooth" }); return; }
    const next = idOf(u.pathname);
    await load(next);
    if (lost(next)) { location.href = u.href; return; }
    if (u.pathname === location.pathname) return;   // a second click while the first was loading
    if (!idOf(location.pathname)) homeY = window.scrollY;
    history.pushState(null, "", u.pathname + u.hash);
    show(u.pathname, u.hash);
  };
  if (id === null) return null;
  const Page = id ? cache.get(id)! : Home;
  return <Ctx.Provider value={go}><Page key={id} /></Ctx.Provider>;
}

/** An internal link. Hovering it starts loading the page behind it. */
export function Go({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useContext(Ctx);
  return <a {...rest} href={to}
    onPointerEnter={() => { load(idOf(to)); }}
    onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }} />;
}

// where a press leads: out = another site, next = another page here, down = further down this page
const WAY = { out: "M4.5 11.5 11.5 4.5M5.5 4.5h6v6", next: "M3 8h10M8.75 3.75 13 8l-4.25 4.25", down: "M8 3v10M3.75 8.75 8 13l4.25-4.25" };
export const Arrow = ({ to = "out" }: { to?: keyof typeof WAY }) => (
  <svg className={`way-${to}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={WAY[to]} />
  </svg>
);
