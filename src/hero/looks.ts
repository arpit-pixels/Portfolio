// One photo, always the same him. A look only changes what a real room would:
// the colour of the light on his edges, what his sunglasses reflect, and one
// small touch of that design on his sleeve. Face, shirt and pose never change.
// Painted ahead of time, not in the visitor's browser: after a change here, or to a photo, run
// `node tools/looks.mjs`, which saves every one of them to public/me.
export const W = 800, H = 1000;   // the photo
export const PAD = 60;            // air round the figure (top and sides)
export const CW = W + PAD * 2, CH = H + PAD;

export type Touch = "dots" | "hatch" | "mesh" | "type" | "grain" | "dust";
export type Look = {
  left?: string; right?: string;  // light on each edge
  rim?: number;                   // how strong that light is, 0 to 1
  wash?: string;                  // a breath of colour over the whole figure (keep its alpha low)
  reflect?: string;               // picture seen in the sunglasses
  touch?: Touch; ink?: string;    // the small touch on the sleeve, and its colour
};

type Ctx = CanvasRenderingContext2D;
const sheet = (): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas"); c.width = CW; c.height = CH;
  return [c, c.getContext("2d", { willReadFrequently: false })!];
};
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// the photo's shadow, thrown (dx, dy) from the photo, without the photo itself
function shade(c: Ctx, im: HTMLImageElement, blur: number, colour: string, dx = 0, dy = 0) {
  c.save();
  c.shadowColor = colour; c.shadowBlur = blur; c.shadowOffsetX = CW * 2 + dx; c.shadowOffsetY = dy;
  c.drawImage(im, PAD - CW * 2, PAD, W, H);
  c.restore();
}

export function halo(im: HTMLImageElement, colour = "rgba(255,255,255,0.5)") {
  const [c, x] = sheet();
  shade(x, im, 34, colour);
  return c;
}

// light from one side: the figure in that colour, less the same figure moved away from the light
function edge(out: Ctx, im: HTMLImageElement, colour: string, side: -1 | 1, rim = 0.32) {
  const [c, x] = sheet();
  x.drawImage(im, PAD, PAD, W, H);
  x.globalCompositeOperation = "source-in"; x.fillStyle = colour; x.fillRect(0, 0, CW, CH);
  x.globalCompositeOperation = "destination-out";
  shade(x, im, 18, "#000", -side * 11, 6);
  out.save(); out.globalCompositeOperation = "screen"; out.globalAlpha = rim; out.drawImage(c, 0, 0); out.restore();
}

const LENSES = [
  { d: "M432 192C440 184 452 181 462 182C478 183 490 188 494 198C496 212 492 228 484 238C478 244 466 245 456 245C442 244 434 238 432 228Z", x: 430, y: 180, w: 68, h: 66 },
  { d: "M519 197C524 190 536 189 546 190C558 192 566 200 568 210C568 226 564 240 557 248C550 250 543 251 537 249C534 238 524 228 519 215Z", x: 517, y: 188, w: 53, h: 63 },
];
function reflection(out: Ctx, pic: HTMLImageElement) {
  for (const l of LENSES) {
    out.save(); out.translate(PAD, PAD); out.clip(new Path2D(l.d));
    out.fillStyle = "rgba(14,14,18,0.72)"; out.fillRect(l.x, l.y, l.w, l.h);
    // mirrored, as a reflection is, and bent a little wider than the lens
    out.translate(l.x + l.w / 2, l.y + l.h / 2); out.scale(-1, 1);
    out.globalAlpha = 0.72;
    const w = l.w * 1.5; out.drawImage(pic, -w / 2, -l.h / 2, w, l.h);
    out.globalAlpha = 1;
    const g = out.createLinearGradient(0, -l.h / 2, 0, l.h / 2);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,10,14,0.75)");
    out.fillStyle = g; out.fillRect(-l.w, -l.h, l.w * 2, l.h * 2);
    out.restore();
  }
}

// how strongly the touch shows here: full at the outer sleeve, gone before the chest
const near = (px: number, py: number) => {
  const d = Math.hypot((px - 70) / 215, (py - 640) / 250);
  return Math.max(0, Math.min(1, (1 - d) * 1.5));
};

function touch(out: Ctx, im: HTMLImageElement, kind: Touch, ink: string) {
  const [c, x] = sheet(), r = rnd(11);
  x.translate(PAD, PAD); x.fillStyle = ink; x.strokeStyle = ink;
  if (kind === "dust") {
    // a few grains leave his far shoulder
    for (let k = 0; k < 420; k++) {
      const t = r() * r(), px = 640 + r() * 130 + t * 80, py = 480 + r() * 330 - t * 130;
      x.globalAlpha = 0.25 + r() * 0.65; const s = 1 + r() * 2.2; x.fillRect(px, py, s, s);
    }
    out.drawImage(c, 0, 0);
    return;
  }
  if (kind === "grain") {
    for (let k = 0; k < 26000; k++) { x.globalAlpha = r() * 0.16; x.fillStyle = r() > 0.5 ? "#fff" : "#000"; x.fillRect(r() * W, r() * H, 2, 2); }
  } else if (kind === "type") {
    const [p, q] = sheet(); q.drawImage(im, 0, 0, W, H);
    const px = q.getImageData(0, 0, W, H).data; p.width = 0;
    x.font = "600 13px 'Geist Mono Variable', monospace"; x.textBaseline = "top";
    for (let y = 380; y < 900; y += 13) for (let u = 0; u < 300; u += 9) {
      const a = near(u, y); if (a <= r() * 0.7) continue;
      const i = (y * W + u) * 4; if (px[i + 3] < 200) continue;
      const lum = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
      x.globalAlpha = 0.3 + a * 0.45; x.fillStyle = "#1a1804"; x.fillText("@%#*+=-:."[Math.min(8, Math.floor(lum * 9))], u, y);
    }
  } else if (kind === "dots") {
    for (let y = 380, row = 0; y < 900; y += 9, row++) for (let u = (row % 2) * 5; u < 300; u += 10) {
      const a = near(u, y); if (a <= 0) continue;
      x.beginPath(); x.arc(u, y, a * 3.6, 0, 7); x.fill();
    }
  } else if (kind === "hatch") {
    // a pen's shading strokes
    x.lineCap = "round"; x.lineWidth = 2;
    for (let k = -500; k < 900; k += 11) for (let s = 0; s < 40; s++) {
      const u = s * 9, y = k + u * 0.9 + 200, a = near(u, y); if (a <= 0.08) continue;
      x.globalAlpha = a * 0.5; x.beginPath(); x.moveTo(u, y); x.lineTo(u + 9, y + 8); x.stroke();
    }
  } else {
    // a model's wire mesh, bowed round the arm
    x.lineWidth = 1.4;
    const at = (i: number, j: number): [number, number] => [i * 19, 360 + j * 19 + Math.sin(i * 0.34) * -26];
    for (let i = 0; i < 17; i++) for (let j = 0; j < 30; j++) {
      const [u, y] = at(i, j), a = near(u, y); if (a <= 0.03) continue;
      x.globalAlpha = a * 0.6; x.beginPath(); x.moveTo(...at(i + 1, j)); x.lineTo(u, y); x.lineTo(...at(i, j + 1)); x.lineTo(...at(i + 1, j)); x.stroke();
    }
  }
  // keep it on him, never past his outline
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "destination-in"; x.drawImage(im, PAD, PAD, W, H);
  out.save(); out.globalAlpha = 0.6; out.drawImage(c, 0, 0); out.restore();
}

export function paint(im: HTMLImageElement, look: Look, pic?: HTMLImageElement) {
  const [c, x] = sheet();
  x.drawImage(im, PAD, PAD, W, H);
  if (look.wash) { x.globalCompositeOperation = "source-atop"; x.fillStyle = look.wash; x.fillRect(0, 0, CW, CH); x.globalCompositeOperation = "source-over"; }
  if (look.touch) touch(x, im, look.touch, look.ink ?? "#fff");
  if (look.left) edge(x, im, look.left, -1, look.rim);
  if (look.right) edge(x, im, look.right, 1, look.rim);
  if (pic && pic.naturalWidth) reflection(x, pic);
  return c;
}

// what each window does to the one photo, same order
export const LOOKS: Look[] = [
  { left: "#c8f535", right: "#f2ffd0", touch: "dots", ink: "#c8f535", reflect: "/hero/onblue.jpg" },
  { left: "#a24bff", right: "#38b6ff", touch: "hatch", ink: "#4a2178", reflect: "/hero/wsup.jpg" },
  { left: "#2f8bff", right: "#a9dcff", touch: "mesh", ink: "#1769ff", reflect: "/hero/sixlabs.jpg" },
  { left: "#6f7780", right: "#8d959e", touch: "type", reflect: "/hero/bluestacksai.jpg" },
  { left: "#ff9a3d", right: "#ff2b3d", wash: "rgba(120, 38, 0, 0.16)", touch: "grain", reflect: "/hero/hoichoi.jpg" },
  { left: "#5a7dff", right: "#cfdcff", wash: "rgba(16, 28, 80, 0.14)", touch: "dust", ink: "#dfe8ff", reflect: "/hero/blueai.jpg" },
];
