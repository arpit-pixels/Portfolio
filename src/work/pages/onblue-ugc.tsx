// What onBlue does, in one scroll: it makes the video, creators post it, the views roll in.
// One phone becomes a crowd of them, then light rises from every screen.
import { lite, PHONE } from "../../phone";
import { theme } from "../../theme/theme";
import { Draw, Film, Pin, mix, rnd, seg, smooth } from "../kit";

const FILM = "/shots/onblue/dragon-finally-naps.mp4", STILL = lite("/shots/onblue/dragon-finally-naps.jpg");
const TIKTOK = "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";
const MARKS = [
  <path key="t" d={TIKTOK} fill="currentColor" />,
  <g key="i" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.4" /><circle cx="17.4" cy="6.6" r="0.6" /></g>,
  <path key="y" fillRule="evenodd" fill="currentColor" d="M5 4.5h14a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Zm4.7 4v7l6-3.5Z" />,
];
// where the copies land, in phone widths from the middle, nearest first
const SPOTS = [[-1, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [3, 0], [0, 1], [-1, 1], [1, 1], [0, -1], [-1, -1], [1, -1], [-2, 1], [2, 1], [-2, -1], [2, -1], [-3, 1], [3, 1], [-3, -1], [3, -1]].filter(([x]) => !PHONE || Math.abs(x) < 2);
let rise = 0;

export function Ugc() {
  return (
    <Pin h={420} className="ugc" draw={(p, st, t) => {
      const go = smooth(seg(p, 0.2, 0.56)); rise = seg(p, 0.6, 0.72);
      st.querySelectorAll<HTMLElement>(".ugc-say p").forEach((e, k) => { const a = [0, 0.29, 0.63][k], b = [0.23, 0.57, 2][k]; const o = k ? seg(p, a, a + 0.05) : 1; e.style.opacity = String(Math.min(o, 1 - seg(p, b, b + 0.05))); });
      const w = st.querySelector<HTMLElement>(".ugc-one")!.offsetWidth, far = mix(1, PHONE ? Math.min(0.62, (window.innerWidth - 48) / (w * 3.28)) : 0.6, go);
      st.querySelector<HTMLElement>(".ugc-all")!.style.transform = `scale(${far.toFixed(4)})`;
      st.querySelectorAll<HTMLElement>(".ugc-copy").forEach((e, k) => {
        const [x, y] = SPOTS[k], q = smooth(seg(go, k * 0.022, k * 0.022 + 0.55)), up = Math.sin(t / 1500 + k * 1.7) * 6 * q;
        e.style.visibility = q > 0 ? "visible" : "hidden";
        e.style.transform = `translate3d(${(x * w * 1.14 * q).toFixed(1)}px,${((y * 1.62 + (x % 2 ? 0.2 : 0)) * w * 1.14 * q + up).toFixed(1)}px,0)`;
      });
    }}>
      <div className="ugc-all">
        {SPOTS.map((_, k) => <div key={k} className="ugc-phone ugc-copy" style={{ zIndex: 20 - k }}><img src={STILL} alt="" loading="lazy" /><i /><svg viewBox="0 0 24 24" aria-hidden="true">{MARKS[k % 3]}</svg></div>)}
        <div className="ugc-phone ugc-one"><Film src={FILM} /><i /></div>
      </div>
      <Draw only={() => (rise <= 0 ? 0 : performance.now())} draw={(c, w, h, t) => {
        if (rise <= 0) return;
        c.fillStyle = theme().accent;
        for (let k = 0, n = PHONE ? 60 : 130; k < n; k++) {
          const f = (t / (3800 + rnd(k) * 3800) + rnd(k + 9)) % 1, x = rnd(k + 3) * w + Math.sin(t / 900 + k) * 10, y = h * (1.04 - f * 1.1), s = (PHONE ? 5 : 7) + rnd(k + 5) * 8;
          c.globalAlpha = rise * Math.sin(f * Math.PI); c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.62); c.lineTo(x + s * 0.62, y); c.lineTo(x - s * 0.5, y + s * 0.62); c.fill();
        }
        c.globalAlpha = 1;
      }} />
      <div className="ugc-say"><p className="big">onBlue makes the <span className="tone">video.</span></p><p className="big">Creators <span className="tone">post it.</span></p><p className="big">The views <span className="tone">roll in.</span></p></div>
    </Pin>
  );
}
