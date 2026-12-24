// 165 loose colours gather into 55 names, then every name changes to its daylight value.
import { PHONE } from "../../phone";
import { Draw, Pin, mix, rnd, seg, smooth } from "../kit";

// the page's own colours: at night, by day
const DAY: [string, string][] = [["#000000", "#ffffff"], ["#ffffff", "#0b0b0d"], ["#9a9a9a", "#5f636b"], ["rgba(255,255,255,0.16)", "rgba(0,0,0,0.15)"], ["rgba(255,255,255,0.12)", "rgba(0,0,0,0.1)"], ["#156efe", "#156efe"], ["#4a8dff", "#1257c9"], ["#45edbc", "#12a37f"], ["#131313", "#ffffff"], ["#1f1f1f", "#f2f4f8"], ["#2a2a2a", "#e7eaf1"], ["#0a0a0a", "#f2f5f9"], ["#ffffff", "#0b0b0d"], ["#f2f2f2", "#16171b"], ["#d0d0d0", "#3c4049"], ["#e6e6e6", "#2a2d34"], ["#dedede", "#2a2d34"], ["#dcdcdc", "#3c4049"], ["#d4d4d4", "#3c4049"], ["#cfcfcf", "#42464e"], ["#8f8f8f", "#767b85"], ["#a9f5dd", "#0b7355"], ["rgba(255,255,255,0.07)", "rgba(0,0,0,0.08)"], ["rgba(255,255,255,0.12)", "rgba(0,0,0,0.13)"], ["rgba(255,255,255,0.4)", "rgba(0,0,0,0.32)"], ["rgba(255,255,255,0.35)", "rgba(0,0,0,0.32)"], ["rgba(255,255,255,0.025)", "rgba(12,18,32,0.03)"], ["rgba(255,255,255,0.03)", "rgba(12,18,32,0.038)"], ["rgba(255,255,255,0.04)", "rgba(12,18,32,0.045)"], ["rgba(255,255,255,0.1)", "rgba(0,0,0,0.09)"], ["rgba(255,255,255,0.17)", "rgba(0,0,0,0.16)"], ["rgba(255,255,255,0.05)", "rgba(0,0,0,0.045)"], ["rgba(17,17,17,0.72)", "rgba(12,18,32,0.035)"], ["rgba(14,14,14,0.86)", "rgba(12,18,32,0.028)"], ["rgba(10,10,10,0.82)", "#ffffff"], ["rgba(0,0,0,0.45)", "rgba(0,0,0,0.035)"], ["rgba(0,0,0,0.55)", "rgba(255,255,255,0.7)"], ["rgba(255,255,255,0.08)", "rgba(0,0,0,0.08)"], ["rgba(8,8,8,0.42)", "rgba(246,247,249,0.72)"], ["rgba(8,8,8,0.55)", "rgba(255,255,255,0.62)"], ["rgba(255,255,255,0.32)", "rgba(0,0,0,0.28)"], ["#ffffff", "#0b0b0d"], ["#111", "#ffffff"], ["#eef2ff", "#1b1f29"], ["#f2f6ff", "#1b1f29"], ["rgba(186,208,255,0.35)", "rgba(21,110,254,0.2)"], ["rgba(255,255,255,0.12)", "rgba(0,0,0,0.14)"], ["rgba(186,208,255,0.4)", "rgba(21,110,254,0.24)"], ["rgba(255,255,255,0.14)", "rgba(0,0,0,0.16)"], ["rgba(17,17,17,0.26)", "rgba(255,255,255,0.3)"], ["rgba(255,255,255,0.45)", "rgba(21,110,254,0.32)"], ["rgba(255,255,255,0.4)", "rgba(21,110,254,0.3)"], ["rgba(74,141,255,0.4)", "rgba(21,110,254,0.16)"], ["rgba(74,141,255,0.18)", "rgba(21,110,254,0.07)"], ["rgba(74,141,255,0.7)", "rgba(21,110,254,0.45)"]];
const COLS = PHONE ? 7 : 11;
let p = 0;

export function Names() {
  return (
    <Pin h={330} className="od-names" draw={(v, st) => {
      p = v; const day = seg(p, 0.7, 0.84);
      st.querySelectorAll<HTMLElement>("p").forEach((e, k) => { const [a, b] = [[-1, 0.2], [0.3, 0.6], [0.72, 2]][k]; e.style.opacity = String(Math.min(k ? seg(p, a, a + 0.07) : 1, 1 - seg(p, b, b + 0.07))); });
      st.querySelector<HTMLElement>(".od-day")!.style.opacity = String(day);
    }}>
      <div className="fill od-day" />
      <Draw only={() => (p < 0.52 ? performance.now() : p)} draw={(c, w, h, t) => {
        const gx = Math.min(w * (PHONE ? 0.128 : 0.074), h * (PHONE ? 0.074 : 0.105)), top = h * (PHONE ? 0.36 : 0.4), day = seg(p, 0.7, 0.84);
        for (let i = 0; i < 165; i++) {
          const k = i % 55, q = smooth(seg(p, 0.12 + rnd(i) * 0.16, 0.34 + rnd(i) * 0.16)), x0 = rnd(i + 3) * w, y0 = mix(top - gx, h * 0.97, rnd(i + 70)), f = (1 - q) * 7;
          const x = mix(x0, w / 2 + ((k % COLS) - (COLS - 1) / 2) * gx, q) + Math.sin(t / 1100 + i) * f, y = mix(y0, top + Math.floor(k / COLS) * gx, q) + Math.cos(t / 1300 + i * 2) * f;
          if (q === 1 && i < 110) continue;   // three became one: only the top one is left to draw
          const r = mix(gx * 0.17, gx * 0.35, q); c.beginPath(); c.arc(x, y, r, 0, 7);
          c.globalAlpha = 1 - day; c.fillStyle = DAY[k][0]; c.fill(); c.globalAlpha = day; c.fillStyle = DAY[k][1]; c.fill(); c.globalAlpha = 1;
          c.lineWidth = 1; c.strokeStyle = `rgba(${day > 0.5 ? "11,11,13" : "255,255,255"},0.22)`; c.stroke();
        }
      }} />
      <p className="big">165 loose colours.</p><p className="big">About 55 names.</p><p className="big od-ink">Change the names. It is day.</p>
    </Pin>
  );
}
