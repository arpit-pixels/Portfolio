// Before and after on the old Mac, side by side: the same floor, drawn 7 times a second and 60.
import { useRef } from "react";
import { clamp, smooth, Draw } from "../kit";

const N = 16, S = "/shots/sixlabs/";
let art: [HTMLImageElement, HTMLImageElement][] = [];
const load = () => { if (!art.length) art = [...Array(N)].map((_, i) => { const a = new Image(), b = new Image(); a.src = `${S}h${i + 1}.webp`; b.src = `${S}a${i + 1}.webp`; return [a, b]; }); };

function floor(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  load(); c.fillStyle = "#e9ecf1"; c.fillRect(0, 0, w, h);
  const tw = w / 3.6, th = tw * 0.58, run = t / 26, drift = run % th, row0 = Math.floor(run / th);
  for (let r = -2; r < h / (th / 2) + 3; r++) for (let q = -1; q < 5; q++) {
    const gr = r - row0 * 2, odd = ((gr % 2) + 2) % 2, x = q * tw + (odd ? tw / 2 : 0), y = r * (th / 2) + drift;
    // a wave of blue crosses the floor from the left, and later leaves the same way
    const a = ((t / 5200 - x / w * 0.42) % 2 + 2) % 2, v = a < 1 ? smooth(clamp(a / 0.16)) : 1 - smooth(clamp((a - 1) / 0.16)), up = Math.sin(v * Math.PI) * th * 0.2;
    const tile = (yy: number) => { c.beginPath(); c.moveTo(x, yy - th / 2 + 4); c.lineTo(x + tw / 2 - 7, yy); c.lineTo(x, yy + th / 2 - 4); c.lineTo(x - tw / 2 + 7, yy); c.closePath(); c.fill(); };
    c.fillStyle = "#cfd5de"; tile(y + 7); c.fillStyle = up > 1 ? "#5b97ff" : v > 0.5 ? "#dbe9ff" : "#fff"; tile(y - up);
    const p = art[((q * 7 + gr * 11) % N + N) % N], s = tw * 0.62;
    if (v < 0.99 && p[0].naturalWidth) { c.globalAlpha = 1 - v; c.drawImage(p[0], x - s / 2, y - up - s * 0.8, s, s); }
    if (v > 0.01 && p[1].naturalWidth) { c.globalAlpha = v; c.drawImage(p[1], x - s / 2, y - up - s * 0.8, s, s); }
    c.globalAlpha = 1;
  }
}
const at = (fps: number) => Math.floor(performance.now() * fps / 1000);

export function Race() {
  const slow = useRef(0);
  return (
    <div className="sl-race" data-rise>
      <figure><div><Draw only={() => (slow.current = at(7))} draw={(c, w, h) => floor(c, w, h, slow.current * 1000 / 7)} /></div><figcaption><b>7 frames a second</b> How it moved on that Mac.</figcaption></figure>
      <figure><div><Draw only={() => at(60)} draw={(c, w, h) => floor(c, w, h, performance.now())} /></div><figcaption><b>60 frames a second</b> How it moves there now.</figcaption></figure>
    </div>
  );
}
