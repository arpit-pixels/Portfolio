// The door: who he is, in a few seconds, the four themes, and two buttons to come in: with music or without.
// Only the buttons open it. Browsers keep a page silent until it is clicked, so the first one also starts the music. It stands on every load where the sound is held back, a refresh
// too, never for someone who switched the music off, and goes by itself where the browser lets sound play.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { held, loud, quiet, useMusic } from "./music";
import { useTheme } from "./theme";
import { Faces } from "./Themes";

const root = document.documentElement, first = held();
if (first) root.classList.add("is-waiting");
// the same facts as on his resume
const FACTS = [["9 years", "of shipping\nproducts"], ["100M+", "users on\nnow.gg"], ["132 parts", "in one design\nsystem"]];

export function Enter() {
  const [shut, setShut] = useState(first), on = useMusic(), { id } = useTheme(), box = useRef<HTMLDialogElement>(null), going = useRef(false);
  const go = (x = innerWidth / 2, y = innerHeight / 2) => {
    if (going.current) return; going.current = true;
    const open = () => { root.classList.remove("is-waiting"); flushSync(() => setShut(false)); };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { open(); return; }
    // the site opens out of the click, as a theme does
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), v = document.startViewTransition(open);
    v.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 900, easing: "cubic-bezier(0.6, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  };
  // from the keyboard a click has no place, so it opens from the middle
  const press = (sound: () => void) => (e: MouseEvent) => { sound(); if (e.detail) go(e.clientX, e.clientY); else go(); };
  useEffect(() => { if (shut && !box.current!.open) { box.current!.showModal(); box.current!.querySelector<HTMLElement>(".btn-volt")!.focus(); box.current!.scrollTop = 0; } }, [shut]);
  // sound was allowed after all (a button gets here first and opens it from where it is)
  useEffect(() => { if (!shut || !on) return; const t = setTimeout(() => go(), 400); return () => clearTimeout(t); }, [on, shut]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!shut) return null;
  return (
    <dialog className="enter" ref={box} aria-labelledby="enter-name" onCancel={(e) => { e.preventDefault(); quiet(); go(); }}>
      <div className="enter-in">
        <div className="enter-say">
          <h2 id="enter-name">Hi, I'm <span className="tone">Arpit.</span></h2>
          <p>Lead Product Designer at BlueStacks, still here after <strong>five rounds of layoffs.</strong> Right now I design onBlue, a UGC marketing platform, and build the AI agents that help me ship it.</p>
          <dl>{FACTS.map(([n, what]) => <div key={n}><dt>{n}</dt><dd>{what}</dd></div>)}</dl>
          <Faces />
          <div className="enter-go">
            <button type="button" className="btn btn-volt" autoFocus onClick={press(loud)}>Enter with music</button>
            <button type="button" className="btn btn-ghost" onClick={press(quiet)}>Enter without</button>
          </div>
        </div>
        <div className="enter-me" aria-hidden="true"><img src={`/me/${id}-halo.webp`} alt="" /><img src={`/me/${id}-0.webp`} alt="" /></div>
      </div>
    </dialog>
  );
}
