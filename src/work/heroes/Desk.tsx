// The breakdown film on its editing desk: twenty one seconds of a real film, with the
// shots, the voice and the words it is made of running under it. Drag the strip to scrub.
import { useEffect, useRef } from "react";
import { clamp, useFrame } from "../kit";
import { lite, PHONE } from "../../phone";

const LONG = 21.5, CUTS = [0, 0.63, 2.8, 3.65, 4.83, 5.63, 11.22, 17.7, LONG];
const SAID: [number, number, string][] = [[0, 0.9, "ke dushman aur ek uski"], [0.95, 2.6, "sabse badi ally"], [2.85, 4.7, "liya hai baaki END mein"], [4.85, 5.75, "Toh kahin mat jaana"], [5.85, 7.8, "Toh sabse pehle basics ye"], [7.9, 9.7, "hai Marvel's Wolverine"], [9.8, 11.6, "PS5 exclusive aa rahi"], [11.7, 14.3, "hai 15 September 2026"], [14.4, 16.3, "Banaya hai Insomniac ne wahi"], [16.4, 17.7, "developers jinhone aapka"], [17.8, 19.3, "favourite Spider-Man banaya"], [19.4, 21.4, "Aaj main aapke saath"]];
const VOICE = "_HLQ66R^G35V988WPY`RKBRXRKB=4454444434444WdC4TR\XPJXUGHa_RTOUNCC844334D`mU9`R6PWSYQM?45445JI5_V[`V]M:RI><:555655EA;66UM8TZ64UTI`VUQ[XINgbP34A8653323333>KGW\cU<M\MFFVflmWMZX@CaWJEUDLGA:787643QWZi=22^YYFS:41:NPK45ORA4544bhbN\NQNHOUJ02mZYOZ]??W60]YSOY`MBGfPPS?[`K35CJB>UN310000000001Gmb\i`faJT^O9UY=2[jeU[]TUD1=F=600000>GaZQ[OmbEWm:JbTQ117?EQSX\\[Yae50Q]=3LXXGJ\\930f][ZVUaSRRVNOHGC5=>100000000000cmmiBHc[g_14QJ2^lh78dg^W[TYP00Y`^YmaO";   // how loud the narrator is, twenty times a second

export function Desk() {
  const box = useRef<HTMLDivElement>(null), vid = useRef<HTMLVideoElement>(null), strip = useRef<HTMLDivElement>(null), wave = useRef<HTMLCanvasElement>(null), clock = useRef(0), drag = useRef<{ x: number; t: number } | null>(null);
  const per = () => strip.current!.offsetWidth / 3 / LONG;   // pixels in a second; the strip is laid three times so it never ends
  useEffect(() => {
    const paint = () => {
      const cv = wave.current!, d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext("2d")!; if (!w) return;
      cv.width = Math.min(8000, w * d); cv.height = h * d; const s = cv.width / (VOICE.length * 3); c.fillStyle = getComputedStyle(cv).color;
      for (let i = 0; i < VOICE.length * 3; i++) { const v = Math.max(0.05, (VOICE.charCodeAt(i % VOICE.length) - 48) / 61) * cv.height; c.fillRect(i * s, (cv.height - v) / 2, Math.max(1, s * 0.62), v); }
    };
    paint(); const ro = new ResizeObserver(paint); ro.observe(wave.current!); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const v = vid.current!, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }); io.observe(v); return () => io.disconnect();
  }, []);
  useFrame(box, (_, dt) => {
    const v = vid.current!;
    if (!drag.current && !v.paused) { clock.current += dt / 1000; const off = v.currentTime - clock.current; clock.current += Math.abs(off) > 0.3 ? off : off * 0.05; }   // the film only tells its time now and then: run on, and lean towards it
    strip.current!.style.transform = `translate3d(${(-(clock.current + LONG) * per()).toFixed(2)}px,0,0)`;
  });
  const grab = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); vid.current!.pause(); drag.current = { x: e.clientX, t: clock.current }; };
  const pull = (e: React.PointerEvent) => { const g = drag.current, v = vid.current!; if (!g) return; clock.current = clamp(g.t - (e.clientX - g.x) / per(), 0, LONG - 0.1); if (!v.seeking) v.currentTime = clock.current; };
  const drop = () => { if (!drag.current) return; drag.current = null; vid.current!.currentTime = clock.current; vid.current!.play().catch(() => {}); };
  return (
    <div className="desk" ref={box}>
      <div className="desk-film"><video ref={vid} src={lite("/shots/breakdown/desk.mp4")} poster={lite("/shots/breakdown/desk.jpg")} muted loop playsInline preload="auto" /></div>
      <div className="desk-time" onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}>
        <div className="desk-strip" ref={strip}>
          <div className="desk-shots">{[0, 1, 2].map((r) => CUTS.slice(0, -1).map((c, i) => <i key={r + "-" + i} style={{ left: `${((r * LONG + c) / LONG / 3) * 100}%`, width: `${((CUTS[i + 1] - c) / LONG / 3) * 100}%`, backgroundImage: `url(/shots/breakdown/t${i + 1}.webp)` }} />))}</div>
          <canvas ref={wave} className="desk-wave" />
          <div className="desk-said">{[0, 1, 2].map((r) => SAID.map(([a, b, w], i) => <span key={r + "-" + i} style={{ left: `${((r * LONG + a) / LONG / 3) * 100}%`, width: `${((b - a) / LONG / 3) * 100}%` }}>{w}</span>))}</div>
        </div>
        <b className="desk-head" />
      </div>
    </div>
  );
}
export const deskHint = PHONE ? "A real film, on its timeline. Drag it." : "A real film on its own timeline. Drag the strip to scrub.";
