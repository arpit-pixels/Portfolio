// A tiny router: the homepage and /work/<id>. A page's code loads before the
// switch, so one screen fades into the next with nothing blank in between.
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ComponentType } from "react";
import { flushSync } from "react-dom";

type Page = ComponentType;
const files = import.meta.glob<{ default: Page }>("./work/pages/*.tsx");
const cache = new Map<string, Page>();
const idOf = (path: string) => /^\/work\/([\w-]+)/.exec(path)?.[1] ?? "";
async function load(id: string) {
  if (!id || cache.has(id)) return;
  const f = files[`./work/pages/${id}.tsx`];
  if (f) cache.set(id, (await f()).default);
}

const Ctx = createContext<(to: string) => void>(() => {});
let homeY = 0;

export function Router({ home: Home }: { home: Page }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const first = idOf(location.pathname);
    load(first).then(() => setId(cache.has(first) ? first : ""));
    const back = () => show(location.pathname, "", true);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  async function show(path: string, hash: string, back = false) {
    const next = idOf(path);
    await load(next);
    const set = () => {
      flushSync(() => setId(cache.has(next) ? next : ""));
      const el = hash ? document.querySelector<HTMLElement>(hash) : null;
      window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : !next && back ? homeY : 0, behavior: "instant" });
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

/** An internal link. Hovering it starts loading the page behind it. */
export function Go({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useContext(Ctx);
  return <a {...rest} href={to}
    onPointerEnter={() => { load(idOf(to)); }}
    onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }} />;
}

export const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
  </svg>
);
