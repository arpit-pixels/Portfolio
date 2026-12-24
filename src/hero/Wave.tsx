// The music, as a halftone glow on parts of him, from the neck down: fine round dots, solid at his edge and finer
// outwards. Never all round him: four patches, two on each side, wander slowly along him and come and go in turn, and
// each swells with its own notes. One pass on the graphics chip: it knows how far every dot is from his outline.
import { useEffect, useRef } from "react";
import { program } from "../gl";
import { beat, spectrum, useMusic } from "../theme/music";
import { useTheme, type ThemeId } from "../theme/theme";

const LIGHT: Record<ThemeId, number[][]> = {
  volt: [[1, 0.16, 0.42], [0.72, 1, 0.2]], temple: [[1, 0.6, 0.2], [0.3, 1, 0.62]],
  rain: [[1, 0.1, 0.14], [1, 0.5, 0.36]], xmas: [[1, 0.28, 0.22], [1, 0.8, 0.36]],
};
const PAD = 0.2, BANDS = 32;   // room round each outline, as a share of its picture

const VERT = `#version 300 es
in vec2 at; out vec2 uv; void main() { uv = at * 0.5 + 0.5; gl_Position = vec4(at, 0.0, 1.0); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D him, tune;
uniform float t, hit, show, px;   // px: one pixel of the screen
uniform vec2 box; uniform vec3 A, B;
in vec2 uv; out vec4 o;
// where: how far along him, from the top of his head (the neck is near 0.65, the shoulder's end 1.0, the bottom 1.4)
float patchAt(float s, float where, float wide, float turn, float band) {
  float here = smoothstep(-0.35, 0.55, sin(t * 0.32 + turn)), x = (s - where - 0.07 * sin(t * 0.21 + turn * 2.0)) / wide;
  return here * exp(-x * x) * (0.4 + 0.95 * textureLod(tune, vec2(band, 0.5), 0.0).r);
}
void main() {
  float k0 = clamp(box.x / 430.0, 0.66, 1.0), CELL = 4.2 * mix(1.0, k0, 0.6);   // a smaller him, on a phone, gets a smaller glow and finer dots
  // the grid leans 45 degrees, as in print; everything below is asked once for the middle of the dot
  vec2 p = vec2(uv.x * 1.6 - 0.3, 1.0 - uv.y * 1.2) * box, g = vec2(p.x + p.y, p.y - p.x) * 0.70711 / CELL, m = (floor(g) + 0.5) * CELL * 0.70711, at = vec2(m.x - m.y, m.x + m.y);
  vec2 e = textureLod(him, (at / box + ${PAD}) / ${1 + 2 * PAD}, 0.0).rg; float d = e.x * box.x, s = e.y;   // pixels from his outline, and where along it
  if (d > 66.0) discard;   // further out than the widest glow ever reaches
  bool left = at.x < box.x * 0.5;
  // the two shoulders take turns, so one of them is always lit; the arms come in between
  float live = left ? max(patchAt(s, 0.92, 0.13, 0.0, 0.12), patchAt(s, 1.16, 0.09, 4.7, 0.5)) : max(patchAt(s, 0.92, 0.13, 3.14, 0.3), patchAt(s, 1.16, 0.09, 1.57, 0.7));
  float R = 46.0 * k0 * live * (0.88 + 0.12 * hit), k = clamp(1.0 - d / max(R, 1.0), 0.0, 1.0);
  float rad = 0.476 * CELL * pow(k, 0.85) * smoothstep(3.0, 14.0 * k0, R);
  float ink = (rad < 0.08 * CELL ? 0.0 : smoothstep(rad + px, rad - px, length(p - at))) * smoothstep(0.42, 0.52, at.y / box.y) * smoothstep(1.0, 0.8, at.y / box.y);
  o = vec4(mix(mix(B, A, smoothstep(0.0, 0.8, d / max(R, 1.0))), vec3(0.93), 0.12), 1.0) * ink * 0.55 * show;   // he covers what lies under him
}`;

/** how far each point is from the outline of a picture (0 inside), and how far along the outline its nearest
    point lies, counted from the top of his head down either side; both in shares of the picture's width */
async function outline(src: string, w: number, h: number) {
  const im = await createImageBitmap(await (await fetch(src)).blob()), pad = Math.round(w * PAD), padY = Math.round(h * PAD), W = w + 2 * pad, H = h + 2 * padY, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d", { willReadFrequently: true })!; x.imageSmoothingQuality = "high"; x.drawImage(im, pad, padY, w, h); im.close();
  const px = x.getImageData(0, 0, W, H).data, far = 1e9, f = new Float64Array(W * H), n = Math.max(W, H), row = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < f.length; i++) { const a = px[i * 4 + 3] / 255; f[i] = a > 0.98 ? 0 : a < 0.02 ? far : Math.max(0, 0.5 - a) ** 2; }
  // walk once round the outline, noting how far the walk has come
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 127, along = new Float32Array(W * H).fill(-1), way = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], path: number[] = [];
  let sx = 0, sy = 0; while (sy < H && !solid(sx, sy)) if (++sx === W) { sx = 0; sy++; }
  for (let x = sx, y = sy, dir = 0, n = 0; n < 9000; n++) {
    path.push(y * W + x); let turn = 0; for (; turn < 8; turn++) { const [a, b] = way[(dir + 5 + turn) % 8]; if (solid(x + a, y + b)) break; }
    if (turn === 8) break; dir = (dir + 5 + turn) % 8; x += way[dir][0]; y += way[dir][1]; if (x === sx && y === sy) break;
  }
  const run = new Float32Array(path.length + 1); path.forEach((q, k) => { const o = path[(k + 1) % path.length]; run[k + 1] = run[k] + Math.hypot((o % W) - (q % W), Math.floor(o / W) - Math.floor(q / W)) * 0.95; });
  path.forEach((q, k) => { along[q] = Math.min(run[k], run[path.length] - run[k]); });
  const near = new Int32Array(W * H).map((_, k) => k), was = new Int32Array(n);
  // the exact distance to the nearest inside point, down and then across (Felzenszwalb and Huttenlocher)
  const line = (from: number, step: number, len: number) => {
    for (let q = 0; q < len; q++) { row[q] = f[from + q * step]; was[q] = near[from + q * step]; }
    let k = 0; v[0] = 0; z[0] = -far; z[1] = far;
    for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (row[q] - row[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = far; }
    for (let q = 0, j = 0; q < len; q++) { while (z[j + 1] < q) j++; f[from + q * step] = row[v[j]] + (q - v[j]) ** 2; near[from + q * step] = was[v[j]]; }
  };
  for (let i = 0; i < W; i++) line(i, W, H);
  for (let i = 0; i < H; i++) line(i * W, 1, W);
  // a light smoothing takes the stairs of the small picture out of the line
  const d = Float32Array.from(f, (s) => Math.sqrt(s) / w), out = d.slice();
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; out[k] = (4 * d[k] + 2 * (d[k - 1] + d[k + 1] + d[k - W] + d[k + W]) + d[k - W - 1] + d[k - W + 1] + d[k + W - 1] + d[k + W + 1]) / 16; }
  // the nearest inside point may sit a step within the outline: take the walk's nearest mark round it, then smooth
  const s1 = new Float32Array(W * H), two = new Float32Array(W * H * 2);
  for (let k = 0; k < s1.length; k++) { const c = near[k]; let best = 99, v = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = c + j * W + i; if (along[q] >= 0 && i * i + j * j < best) { best = i * i + j * j; v = along[q]; } } s1[k] = v / w; }
  for (let turn = 0; turn < 2; turn++) {
    const from = s1.slice();
    for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) { const k = j * W + i; if (d[k] > 0.2) continue; let v = 0, m = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const e = from[k + b * W + a]; if (Math.abs(e - from[k]) < 0.05) { v += e; m++; } } s1[k] = v / m; }
  }
  for (let k = 0; k < s1.length; k++) { two[k * 2] = out[k]; two[k * 2 + 1] = s1[k]; }
  return { d: two, W, H };
}

type Gpu = { gl: WebGL2RenderingContext; kit: NonNullable<ReturnType<typeof program>> };
function setUp(cv: HTMLCanvasElement): Gpu | null {
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false }), kit = gl && program(gl, VERT, FRAG);
  if (!gl || !kit) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(kit.prog, "at"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  ([["him", gl.TEXTURE_2D], ["tune", gl.TEXTURE_2D]] as const).forEach(([name, kind], k) => {
    gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(kind, gl.createTexture()); gl.uniform1i(kit.u(name), k);
    for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind, what, how);
  });
  return { gl, kit };
}

export function Wave() {
  const on = useMusic(), { id } = useTheme(), ref = useRef<HTMLCanvasElement>(null), gpu = useRef<Gpu | null>(null);
  useEffect(() => {
    const cv = ref.current!;
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches || !(gpu.current ??= setUp(cv))) return;
    const { gl, kit } = gpu.current, bands = new Uint8Array(BANDS), level = new Float32Array(BANDS);
    let raf = 0, seen = true, ready = false, dead = false, shown = 0, last = 0, w = 1, h = 1;
    // the dots have edges, so they are drawn as sharp as the screen shows them, up to three times
    const size = () => { const k = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k); w = cv.clientWidth / 1.6; h = cv.clientHeight / 1.2; };
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size(); ro.observe(cv); io.observe(cv);
    void (async () => {
      const me = await outline(`/me/${id}-0.webp`, 345, 398); if (dead) return;
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, me.W, me.H, 0, gl.RG, gl.FLOAT, me.d); ready = true;
    })().catch(() => {});
    const clear = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const b = beat(), sp = spectrum(), dt = Math.min(50, now - last); last = now;
      if (!seen || !ready) return;
      // he comes first: nothing while a theme is still opening, then the glow fades in behind him
      if (b < 0 || !sp || document.documentElement.classList.contains("is-turning")) { shown = 0; clear(); return; }
      shown = Math.min(1, shown + dt / 1100);
      // 32 notes from low to high: up at once, down slowly, each softened by its neighbours so the hills are round
      for (let k = 0; k < BANDS; k++) { const v = (sp[Math.round(1 + 90 * (k / BANDS) ** 1.8)] / 255) ** 1.6 * (1 + k / BANDS); level[k] = Math.max(v, level[k] * 0.92); }
      for (let k = 0; k < BANDS; k++) { let v = 0; for (let j = -2; j <= 2; j++) v += level[Math.min(BANDS - 1, Math.max(0, k + j))] * (3 - Math.abs(j)); bands[k] = Math.min(255, (v / 9) * 255); }
      gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, BANDS, 1, 0, gl.RED, gl.UNSIGNED_BYTE, bands);
      gl.viewport(0, 0, cv.width, cv.height); gl.scissor(0, 0, cv.width, Math.ceil(cv.height / 2)); gl.enable(gl.SCISSOR_TEST);   // the glow starts at his neck: nothing above is ever lit
      gl.uniform1f(kit.u("t"), (now / 1000) % 600); gl.uniform1f(kit.u("hit"), (1 - (b % 1)) ** 2 * (Math.floor(b) % 4 ? 0.55 : 1)); gl.uniform1f(kit.u("px"), cv.clientHeight / cv.height); gl.uniform1f(kit.u("show"), shown);
      gl.uniform2f(kit.u("box"), w, h);
      LIGHT[id].forEach((c, k) => gl.uniform3fv(kit.u("AB"[k]), c));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
    };
    raf = requestAnimationFrame(frame);
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clear(); };
  }, [on, id]);
  return <canvas className="hero-wave" ref={ref} aria-hidden="true" />;
}
