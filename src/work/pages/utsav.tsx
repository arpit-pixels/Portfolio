// Utsav Kamboj: she turns to the pointer, a floor plan becomes a house, and
// four shutters open on her series. The house is the one drawn on her own site.
import { useEffect, useRef } from "react";
import { House } from "../house.js";
import { Shell } from "../Shell";
import { Draw, End, Open, Pin, clamp, mix, seg, smooth, usePointer } from "../kit";
import { PHONE } from "../../phone";

const RING = ["tedxstage", "visionary", "conclavestage", "cleanup", "baicstage", "council", "foaid", "home"];
const picture = (src: string) => { const i = new Image(); i.src = src; return i; };
const ready = (i?: HTMLImageElement) => !!i?.complete && i.naturalWidth > 0;

// turn.webp: 24 heads, 6 across, from her left to her right, the same distance apart (tools/utsav.py)
function Turn() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true), at = useRef(11), pics = useRef<HTMLImageElement[]>([]);
  useEffect(() => { pics.current = [picture("/shots/utsav/turn.webp"), ...RING.map((n) => picture(`/shots/utsav/ring-${n}.webp`))]; }, []);
  return (
    <div className="fill" ref={box}>
      <Draw draw={(c, w, h, t, dt) => {
        const P = ptr.current, [her, ...ring] = pics.current, look = P.inside ? clamp(P.nx * 1.25, -1, 1) : 0;
        at.current += (11 + look * (look < 0 ? 11 : 12) - at.current) * Math.min(1, dt / 130);
        // her pictures stand on a wall that curves around her
        const rw = PHONE ? w * 0.36 : Math.min(w * 0.14, h * 0.27), rh = rw * 1.25, y = h * (PHONE ? 0.3 : 0.27), n = ring.length;
        for (let i = 0; i < n; i++) {
          const x = (((i / n + t / 60000 - look * 0.02) % 1 + 1) % 1 - 0.5) * n * rw * 1.18, far = Math.abs(x) / (w / 2), im = ring[i];
          if (!ready(im) || Math.abs(x) > w / 2 + rw) continue;
          const s = 0.8 + 0.42 * far * far; c.globalAlpha = 0.85 * clamp((1.3 - far) / 0.5); c.drawImage(im, w / 2 + x * (1 + 0.12 * far * far) - (rw * s) / 2, y - (rh * s) / 2, rw * s, rh * s);
        }
        if (!ready(her)) return;
        // two neighbouring heads, mixed, so she turns without steps
        const H = PHONE ? Math.min(h * 0.68, w * 1.5) : h * 0.86, W = H * 0.75, a = Math.floor(at.current), k = at.current - a, head = (i: number, o: number) => { c.globalAlpha = o; c.drawImage(her, (i % 6) * 480, Math.floor(i / 6) * 640, 480, 640, (w - W) / 2, h - H, W, H); };
        head(a, 1); if (k > 0.02 && a < 23) head(a + 1, k);
      }} />
    </div>
  );
}

function Build() {
  const prog = useRef(0);
  return (
    <Pin h={440} className="build" draw={(p, st) => {
      prog.current = p; const q = (s: string) => st.querySelector<HTMLElement>(s)!;
      q(".build-dusk").style.opacity = String(seg(p, 0.66, 0.74)); q(".build-lit").style.opacity = String(smooth(seg(p, 0.8, 0.9)));
      q(".build-a").style.opacity = String(1 - seg(p, 0.3, 0.38)); q(".build-b").style.opacity = String(seg(p, 0.86, 0.94));
    }}>
      <div className="build-art">
        <Draw draw={(c, w, h) => { const p = prog.current; if (p < 0.76) House.draw(c, { x: 0, y: 0, w, h }, seg(p, 0, 0.3), seg(p, 0.3, 0.68), 1, 0.7); }} />
        <img className="fill build-dusk" src="/shots/utsav/dusk.webp" alt="" /><img className="fill build-lit" src="/shots/utsav/lit.webp" alt="" />
      </div>
      <p className="big build-a">Scroll, and it <span className="tone">draws.</span></p>
      <p className="big build-b">Someone is <span className="tone">home.</span></p>
    </Pin>
  );
}

const REELS = [["filler", "12.2M"], ["rattrap", "9.7M"], ["redoxide", "3.5M"], ["kadappa", "3.1M"]];
export default function Page() {
  return (
    <Shell>
      <Open className="turn" title={<>She turns <span className="tone">to you.</span></>} hint="Move over her, left to right."><Turn /></Open>
      <Build />
      <Pin h={300} className="shutters" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".shutter").forEach((e, i) => {
          const o = smooth(seg(p, 0.08 + i * 0.13, 0.32 + i * 0.13)), [l, r] = e.querySelectorAll<HTMLElement>("i");
          l.style.transform = `rotateY(${-o * 118}deg)`; r.style.transform = `rotateY(${o * 118}deg)`;
          e.querySelector("img")!.style.transform = `scale(${mix(1.25, 1, o)})`; e.querySelector("b")!.style.opacity = String(seg(o, 0.6, 1));
        });
      }}>
        <div className="shutter-row">{REELS.map(([n, v]) => <div key={n} className="shutter"><span><img src={`/shots/utsav/bd-${n}.webp`} alt="" loading="lazy" /></span><i /><i /><b>{v}</b></div>)}</div>
        <p className="big">Four windows. Millions of <span className="tone">views.</span></p>
      </Pin>
      <End id="utsav" role="Design and build for Architect Utsav Kamboj, 2026." link={["Visit her media kit", "https://utsavkamboj.pages.dev"]} />
    </Shell>
  );
}
