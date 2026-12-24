// Utsav's first screen: a brick wall in rat trap bond, the kind she teaches. The bricks step
// back one after another until she is behind it, and the pointer is a lamp moving over the
// wall. Every brick is worked out on the graphics chip, so nothing here can stutter.
import { useEffect, useRef } from "react";
import { program } from "../../gl";
import { clamp, calm, mix, useFrame, usePointer } from "../kit";
import { PHONE } from "../../phone";

const VERT = `#version 300 es
void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 size, lamp, pc, ps; uniform float d, open, bh; uniform sampler2D pic; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * d - gl_FragCoord.y) / d;
  float row = floor(p.y / bh), per = bh * 4.3, sw = bh * 3., x = p.x / per + mod(row, 2.) * .5, c = floor(x), f = fract(x) * per;
  bool head = f > sw; vec2 cell = vec2(head ? per - sw : sw, bh), q = vec2(head ? f - sw : f, p.y - row * bh), id = vec2(c * 2. + (head ? 1. : 0.), row);
  float r = h(id + 3.7), r2 = h(id + 91.3), m = max(1.5, bh * .07);
  vec2 e = abs((p - q + cell * .5 - pc) / (ps * .5)); float dist = pow(pow(e.x, 3.) + pow(e.y, 3.), 1. / 3.);
  float k = clamp((open * 1.9 - dist - r * .5) * 1.7, 0., 1.) * (1. - smoothstep(.62, .86, dist + (r - .5) * .34));
  float ld = length(p - lamp), hole = head ? 1. : 0.;
  k = k * k * (3. - 2. * k); float wide = k;   // the small bricks also leave clean holes, near her and wherever the lamp goes
  k = max(k, hole * smoothstep(1.5, 1.2, dist + r2 * .7) * smoothstep(.6, 1., open));
  k = max(k, hole * step(.3, r2) * smoothstep(.25, .75, exp(-ld * ld / (bh * bh * 13.))));
  // what is behind the wall: her, and a warm room around her
  vec2 uv = (p - pc) / vec2(ps.x, ps.x * 1.5) + vec2(.5, .47);
  vec2 inside = smoothstep(vec2(0.), vec2(.06), uv) * smoothstep(vec2(0.), vec2(.06), 1. - uv);
  vec3 room = vec3(.93, .5, .2) * (.75 - .4 * smoothstep(.6, 2.2, dist)), back = mix(room, texture(pic, clamp(uv, 0., 1.)).rgb * 1.06, inside.x * inside.y);
  vec2 half_ = (cell * .5 - m * .5) * (1. - k), s = q - cell * .5, g = abs(s) - half_; float sd = max(g.x, g.y);
  vec2 full = abs(s) - (cell * .5 - m * .5); float joint = smoothstep(-.7, .3, max(full.x, full.y)) * (1. - smoothstep(.72, .95, wide));
  back *= mix(1., smoothstep(0., bh * .3, min(q.x, q.y) - m), .7 * (1. - smoothstep(.8, 1., wide)));
  // the clay
  float gr = n(p * .55) * .5 + n(p * .16 + id) * .5, edge = smoothstep(-bh * .1, 0., sd);
  vec3 clay = mix(vec3(.36, .145, .095), vec3(.66, .3, .19), r) * (.72 + .5 * gr);
  vec2 lean = vec2(n(p * .5 + 9.) - .5, n(p * .5 + 31.) - .5) * .55 + sign(s) * edge * vec2(step(g.y, g.x), step(g.x, g.y)) * .8;
  vec3 no = normalize(vec3(lean, 1.)), li = normalize(vec3(lamp - p, bh * 2.6));
  float near = 1. / (1. + ld * ld / (bh * bh * 30.)), spill = exp(-max(dist - .72, 0.) * 2.1) * open;
  vec3 light = vec3(.2, .2, .225) + vec3(1., .86, .68) * (max(dot(no, li), 0.) * near * 1.5) + vec3(1., .55, .25) * spill * .34;
  vec3 wall = clay * light * (1. - k * .55); wall = mix(wall, vec3(.2, .17, .15) * light * (.7 + .4 * gr), joint);
  float brick = max((1. - smoothstep(-.6, .6, sd)) * (1. - smoothstep(.35, .62, k)), joint);
  o = vec4(mix(back, wall, brick), 1.);
}`;

export function Wall() {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), ptr = usePointer(box, true);
  const s = useRef<{ gl?: WebGL2RenderingContext | null; u?: (n: string) => WebGLUniformLocation | null; ready: boolean; open: number; x: number; y: number }>({ ready: false, open: 0, x: 0, y: 0 });
  useEffect(() => {
    const el = cv.current!, o = s.current, gl = o.gl = el.getContext("webgl2", { alpha: false, antialias: false, depth: false }), kit = gl && program(gl, VERT, FRAG);
    if (!gl || !kit) return;
    o.u = kit.u; o.ready = false;
    const im = new Image();
    im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); o.ready = true; };
    im.src = PHONE ? "/c/utsav/slats-s.webp" : "/c/utsav/slats.webp";
    return () => { setTimeout(() => { if (!el.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); }); };
  }, []);
  useFrame(box, (t, dt) => {
    const o = s.current, gl = o.gl, el = cv.current!, w = el.clientWidth, h = el.clientHeight, d = Math.min(1.5, window.devicePixelRatio || 1);
    if (!gl || !o.u || !o.ready || !w || !h) return;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); gl.viewport(0, 0, el.width, el.height); }
    o.open = calm() ? 1 : clamp(o.open + dt / 3000);
    const P = ptr.current, on = P.inside && !(PHONE && P.x < 0), tx = on ? P.x : w * (0.3 + Math.sin(t / 2600) * 0.12), ty = on ? P.y : h * (0.36 + Math.cos(t / 3300) * 0.12), k = o.x ? 1 - Math.exp(-dt / 140) : 1;
    o.x = mix(o.x, tx, k); o.y = mix(o.y, ty, k);
    const wide = PHONE ? w * 1.0 : Math.min(h * 0.86, w * 0.42), edge = Math.max(24, (w - Math.min(w, 104 * parseFloat(getComputedStyle(document.documentElement).fontSize))) / 2), cx = PHONE ? w / 2 : w - edge - wide * 0.47, cy = PHONE ? h * 0.36 : h * 0.52, u = o.u;
    gl.uniform2f(u("size"), w, h); gl.uniform2f(u("lamp"), o.x, o.y); gl.uniform2f(u("pc"), cx, cy); gl.uniform2f(u("ps"), wide, PHONE ? h * 0.62 : h * 1.02);
    gl.uniform1f(u("d"), d); gl.uniform1f(u("open"), 1 - (1 - o.open) ** 2); gl.uniform1f(u("bh"), PHONE ? h / 30 : h / 21);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  return <div className="fill" ref={box}><canvas ref={cv} className="fill" role="img" aria-label="Utsav Kamboj, seen through an opening in a brick wall" /></div>;
}
