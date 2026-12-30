// Tells the counter that a page was opened, and where the visitor came from (public/_worker.js).
// Links we post carry ?from=linkedin and the like. Appy opens /?me once on each of his own devices and is never counted there.
const HIT = import.meta.env.VITE_HIT ?? "https://appyships.pages.dev/hit";
let source = "", quiet = !import.meta.env.PROD || navigator.webdriver;
try {
  const q = new URLSearchParams(location.search), ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
  if (q.has("me")) localStorage.setItem("me", "1");
  if (localStorage.getItem("me")) quiet = true;
  source = q.get("from") ?? q.get("utm_source") ?? (ref === location.hostname ? "" : ref);
  // the mark leaves the address, so a visitor who passes the link on does not pass our mark on
  if (q.has("from") || q.has("me")) history.replaceState(history.state, "", location.pathname + location.hash);
} catch { /* a browser that forbids storage is simply counted */ }

export function visit(path: string) {
  if (!quiet) navigator.sendBeacon?.(HIT, JSON.stringify({ p: path.replace(/(.)\/$/, "$1"), s: source }));
}
