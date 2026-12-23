// Four worlds, one site. A theme is a name on <html data-theme>; its colours and
// lettering are in themes.css, its weather in World.tsx, and here is the rest.
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type ThemeId = "volt" | "temple" | "rain" | "xmas";
export type Theme = { id: ThemeId; name: string; photo: string; bg: string; accent: string; light?: [string, string]; wash?: string; halo?: string };
export const THEMES: Theme[] = [
  { id: "volt", name: "Arpit", photo: "/img/me-real.webp", bg: "#0b0b0a", accent: "#c6f432", halo: "rgba(255, 255, 255, 0.2)" },
  { id: "temple", name: "Ocarina of Time", photo: "/themes/me-temple.webp", bg: "#040f0c", accent: "#f0c85a", light: ["#ffd45e", "#7dffc0"], wash: "rgba(0, 48, 30, 0.14)", halo: "rgba(170, 255, 190, 0.2)" },
  { id: "rain", name: "Batman", photo: "/themes/me-rain.webp", bg: "#0a0708", accent: "#ff3b3f", light: ["#ff1f2b", "#ff5a4d"], wash: "rgba(60, 0, 8, 0.2)", halo: "rgba(255, 50, 56, 0.24)" },
  { id: "xmas", name: "Happy Christmas", photo: "/themes/me-xmas.webp", bg: "#0a1428", accent: "#ffc95c", light: ["#ffb04a", "#a9ccff"], wash: "rgba(10, 24, 66, 0.12)", halo: "rgba(255, 226, 170, 0.22)" },
];
const KEY = "theme", root = document.documentElement;
const find = (id?: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];
let now = find(root.dataset.theme);
const heard = new Set<() => void>();

export const theme = () => now;
export const onTheme = (f: () => void) => { heard.add(f); };
export const useTheme = () => useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, theme);

/** which window faces the visitor in the hero, so a new theme starts with the right light on the photo */
export const facing = { k: 0 };
const ready = (src: string) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
export const warm = (id: ThemeId) => Promise.all([ready(`/me/${id}-halo.webp`), ready(`/me/${id}-${facing.k}.webp`), id === "volt" ? 0 : ready(`/themes/${id}.webp`)]);

const put = (t: Theme) => {
  now = t; root.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
  try { localStorage.setItem(KEY, t.id); } catch { /* private window */ }
  flushSync(() => heard.forEach((f) => f()));
};
// the new world opens out of the circle that was pressed
export async function setTheme(id: ThemeId, x: number, y: number) {
  const t = find(id);
  if (t === now) return;
  await Promise.race([warm(id), new Promise((go) => setTimeout(go, 1500))]);
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { put(t); return; }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("is-turning");
  const v = document.startViewTransition(() => put(t));
  v.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 900, easing: "cubic-bezier(0.6, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  v.finished.finally(() => root.classList.remove("is-turning"));
}
