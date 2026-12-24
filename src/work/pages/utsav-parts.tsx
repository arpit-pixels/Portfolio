// Three drawings for the Utsav story: how much bigger her best reel was, the head
// that turns, and the same page at two speeds.
import { useEffect, useRef, type CSSProperties } from "react";
import { PHONE } from "../../phone";
import { calm, clamp, Draw, mix, useFrame, usePointer } from "../kit";

// one brick is one of the reel the old kit showed: 156,648 views. 12.2 million is seventy eight of them.
export function Bricks() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-up"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div data-rise><div className="bricks" ref={box}>
      <figure><div className="bricks-one"><i /></div><figcaption><b>156,648 views</b>The best reel in her old kit.</figcaption></figure>
      <figure><div className="bricks-all">{[...Array(78)].map((_, i) => <i key={i} style={{ "--d": 77 - i } as CSSProperties} />)}</div><figcaption><b>12.2 million views</b>The best reel on her Instagram. It was not in the kit.</figcaption></figure>
    </div></div>
  );
}

// her head follows the pointer: twenty five pictures, the two nearest mixed while she moves, one sharp picture when she
// stops. Picture 9 is her real photo. Between 4 and 5 she blinked, so those are left out and never mixed.
const N = 25, MID = 9, BLINK = 4;
export function Turn() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true), pics = useRef<HTMLImageElement[]>([]), at = useRef(MID), want = useRef(false);
  useEffect(() => {
    const el = box.current!, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { want.current = true; load(MID); if (!calm()) for (let i = 0; i < N; i++) load(i); io.disconnect(); } }, { rootMargin: "60%" });
    const load = (i: number) => { if (pics.current[i]) return; const im = new Image(); im.src = `/c/utsav/head-${String(i).padStart(2, "0")}${PHONE ? "-s" : ""}.webp`; pics.current[i] = im; };
    io.observe(el); return () => io.disconnect();
  }, []);
  const has = (i: number) => pics.current[i]?.complete && pics.current[i].naturalWidth > 0;
  useFrame(box, (_, dt) => {
    const p = ptr.current, x = p.inside && !calm() ? clamp(p.nx * 1.15, -1, 1) : 0, goal = Math.round(x < 0 ? MID * (1 + x) : mix(MID, N - 1, x));
    at.current += (goal - at.current) * (1 - Math.exp(-(dt || 8) / 130));
    if (Math.abs(goal - at.current) < 0.01) at.current = goal;
  });
  return (
    <div className="turn-u" ref={box} role="img" aria-label="Utsav Kamboj turning her head to follow the pointer">
      <Draw only={() => at.current.toFixed(2) + pics.current.filter((_, i) => has(i)).length} draw={(c, w, h) => {
        const lo = Math.floor(at.current), a = lo === BLINK ? Math.round(at.current) : lo, f = lo === BLINK ? 0 : at.current - a, near = has(a) ? a : has(MID) ? MID : -1; if (near < 0) return;
        const put = (i: number, o: number) => { const im = pics.current[i], k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; c.globalAlpha = o; c.drawImage(im, (w - iw) / 2, h - ih, iw, ih); };
        put(near, 1); if (f > 0.02 && near === a && a + 1 < N && has(a + 1)) put(a + 1, f); c.globalAlpha = 1;
      }} />
    </div>
  );
}

// the same row of pictures, drawn 13 times a second and 55 times a second
const SEEN = ["home", "tedxstage", "visionary", "baicstage", "conclavestage", "cleanup"];
export function Speeds() {
  const box = useRef<HTMLDivElement>(null);
  useFrame(box, (t) => {
    if (calm()) return;
    box.current!.querySelectorAll<HTMLElement>("[data-fps]").forEach((e) => {
      const step = 1000 / +e.dataset.fps!, s = Math.floor(t / step) * step, half = e.scrollWidth / 2;
      e.style.transform = `translate3d(${(-((s * (PHONE ? 0.09 : 0.16)) % half)).toFixed(1)}px,0,0)`;
    });
  });
  return (
    <div data-rise><div className="speeds" ref={box}>
      {([["12 to 13", "pictures a second, before", 13], ["52 to 56", "pictures a second, after", 55]] as const).map(([n, says, fps]) => (
        <div key={n} className={fps > 13 ? "is-fast" : ""}>
          <p><b>{n}</b>{says}</p>
          <div className="speeds-lane"><div data-fps={fps}>{[...SEEN, ...SEEN, ...SEEN, ...SEEN].map((s, i) => <img key={i} src={`/c/utsav/ring-${s}.webp`} alt="" loading="lazy" decoding="async" />)}</div></div>
        </div>
      ))}
    </div></div>
  );
}
