// The photo at the front of the hero. It is one photo throughout; each window on
// the drum only relights it, and one light fades into the next. Every light was
// painted ahead of time (looks.ts, tools/looks.mjs), so nothing is worked out here.
const CW = 920, CH = 1060;
const load = async (src: string) => { try { return await createImageBitmap(await (await fetch(src)).blob()); } catch { return undefined; } };

export function mountPortrait(canvas: HTMLCanvasElement, id: string, count: number, first = 0, ms = 700) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { show: (_: number) => {}, destroy: () => {} };
  if (canvas.width !== CW) { canvas.width = CW; canvas.height = CH; }   // else the last photo stays up until this one is ready
  const him: (ImageBitmap | undefined)[] = Array.from({ length: count }, () => undefined);
  let glow: ImageBitmap | undefined;
  let cur = first, next = -1, t0 = 0, raf = 0, dead = false, drawn = false;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the first look at once, the others one at a time once the page has settled
  void (async () => {
    const [a, b] = await Promise.all([load(`/me/${id}-halo.webp`), load(`/me/${id}-${first}.webp`)]);
    if (dead) return;
    glow = a; him[first] = b; kick();
    await new Promise((go) => setTimeout(go, 1200));
    for (let i = 1; i < count && !dead; i++) { const k = (first + i) % count; him[k] = await load(`/me/${id}-${k}.webp`); if (k === next) { t0 = performance.now(); kick(); } }
  })();

  function draw(now: number) {
    raf = 0;
    if (dead || !glow || (next >= 0 && !him[next] && him[cur] && drawn)) return;   // a look still on its way is waited for, not polled
    const from = him[cur], to = next >= 0 ? him[next] : undefined;
    if (!from) return;
    const k = to ? Math.min(1, (now - t0) / ms) : 0, e = k * k * (3 - 2 * k);
    drawn = true;
    ctx!.clearRect(0, 0, CW, CH);
    ctx!.globalAlpha = 1; ctx!.drawImage(glow, 0, 0);
    // the old light stays whole until the new one has mostly come in over it, so he never goes thin
    ctx!.globalAlpha = to ? 1 - Math.max(0, (e - 0.6) / 0.4) : 1; ctx!.drawImage(from, 0, 0);
    if (to) { ctx!.globalAlpha = e; ctx!.drawImage(to, 0, 0); }
    if (to && k >= 1) { cur = next; next = -1; }
    if (next >= 0) raf = requestAnimationFrame(draw);
  }
  function kick() { if (!raf && !dead) raf = requestAnimationFrame(draw); }

  return {
    show(k: number) {
      k = ((k % count) + count) % count;
      if (k === cur && next < 0) return;
      if (next >= 0 && him[next]) cur = next;
      if (still && him[k]) { cur = k; next = -1; } else { next = k; t0 = performance.now(); }
      kick();
    },
    destroy() { dead = true; cancelAnimationFrame(raf); him.forEach((b) => b?.close()); glow?.close(); },
  };
}
