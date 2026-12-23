// The four circles at the top right. The first is Appy himself; Ocarina of Time and Batman are
// the pictures he gave, cut out (tools/themes/pop.py). All four stand a little out of their circles.
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { setTheme, THEMES, useTheme, warm, type ThemeId } from "./theme";

export function Themes() {
  const cur = useTheme(), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => { if (!(e instanceof KeyboardEvent ? e.key !== "Escape" : box.current!.contains(e.target as Node))) setOpen(false); };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", out);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", out); };
  }, [open]);
  const pick = (id: ThemeId) => (e: MouseEvent<HTMLButtonElement>) => {
    if (id === cur.id) { setOpen(!open); return; }
    const r = e.currentTarget.getBoundingClientRect();
    setOpen(false); void setTheme(id, r.left + r.width / 2, r.top + r.height / 2);
  };
  return (
    <div className={"themes" + (open ? " is-open" : "")} ref={box} role="group" aria-label="Theme">
      {THEMES.map((t, k) => (
        // --n: its place in the list that drops down on small screens
        <button key={t.id} type="button" style={{ "--n": 1 + THEMES.filter((o, j) => j < k && o.id !== cur.id).length } as CSSProperties} className={`theme theme--${t.id}`} aria-pressed={t.id === cur.id} aria-label={`${t.name} theme`} onClick={pick(t.id)} onPointerEnter={() => void warm(t.id)}>
          <span className="theme-disc" /><span className="theme-head"><img src={`/themes/head-${t.id}.webp`} alt="" width={174} height={180} /></span>
          <span className="theme-name">{t.name}</span>
        </button>
      ))}
    </div>
  );
}
