// The hero drum: desktop-size windows on a turning cylinder, one facing you,
// one cut off at each side. The lens fringe (chromatic aberration), the blur
// and the dimming all grow toward the screen edges and are done in the shader,
// so no CSS filter ever animates (those cap Mac Chrome at 30 fps).
// Made to be light on an old laptop: plain WebGL and no 3D library, the sharp middle
// costs a few texture reads instead of 21, only the window in front runs its film, and
// nothing is drawn unless something on it changed.
import { program } from "../gl";

// hold: ms the window stays in front (its film starts as it arrives)
export type Slide = { name: string; url: string; poster: string; video?: string; hold?: number };

const W = 1.6, H = 1.0, GAP = 0.1, BENDS = 40;
const HOLD = 3200;
export const TURN = 1300; // ms a window stays, ms the drum takes to step
const LENS = Math.tan((13 * Math.PI) / 180);   // half of a 26 degree lens

const VERT = /* glsl */ `#version 300 es
  in vec2 at;                 // across the window, up the window: -0.5 to 0.5
  uniform vec4 uCam;          // drum radius, camera distance, lens across, lens up
  uniform vec2 uTurn;         // this window's place on the drum, the tip of the whole scene
  out vec2 vUv;
  out float vNdcX;
  void main() {
    vUv = at + 0.5;
    float a = at.x * ${W.toFixed(1)} / uCam.x + uTurn.x;
    vec3 p = vec3(sin(a) * uCam.x, at.y * ${H.toFixed(1)}, (cos(a) - 1.0) * uCam.x);
    float c = cos(uTurn.y), s = sin(uTurn.y), z = p.y * s + p.z * c - uCam.y;
    gl_Position = vec4(p.x * uCam.z, (p.y * c - p.z * s) * uCam.w, 0.0, -z);
    vNdcX = gl_Position.x / gl_Position.w;
  }`;

const FRAG = /* glsl */ `#version 300 es
  precision highp float;
  uniform sampler2D map;
  uniform sampler2D uBar;  // the window's title bar
  uniform float uFocus;    // where the sharp zone ends, in screen halves
  uniform float uVideo;    // 1 when the map is a video
  in vec2 vUv;
  in float vNdcX;
  out vec4 outColor;

  const float BAR = 0.056;     // title bar, share of the window height
  const float RAD = 0.034;     // corner radius, share of the height
  const float ASPECT = ${(W / H).toFixed(4)};

  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(ASPECT, 1.0);
    float d = box(p, vec2(ASPECT, 1.0) * 0.5, RAD);
    float aa = fwidth(d) * 1.2;
    float alpha = 1.0 - smoothstep(-aa, 0.0, d);
    vec2 uv = vec2(vUv.x, vUv.y / (1.0 - BAR));
    vec2 gx = dFdx(uv) * 0.7071, gy = dFdy(uv) * 0.7071;   // half a step sharper than the usual choice
    float w1 = fwidth(vUv.y);
    vec2 buv = vec2(vUv.x, clamp((vUv.y - 1.0 + BAR) / BAR, 0.0, 1.0));
    vec2 bx = dFdx(buv), by = dFdy(buv);
    if (alpha < 0.004) discard;

    float e = smoothstep(uFocus, 1.05, abs(vNdcX));   // 0 in the middle, 1 at the edge
    float side = sign(vNdcX);
    vec3 col, bar;
    vec2 ca = vec2(e * 0.0065 * side, 0.0);      // the fringe pulls red and blue apart
    if (e < 0.004) {
      // a film has no shrunken copies of itself (making them for every frame is the dear part), so four reads
      // inside the pixel do the shrinking; a still has them and needs one
      if (uVideo > 0.5) { vec2 q = gx * 0.35, w = gy * 0.35; col = (texture(map, uv + q + w).rgb + texture(map, uv + q - w).rgb + texture(map, uv - q + w).rgb + texture(map, uv - q - w).rgb) * 0.25; }
      else col = textureGrad(map, uv, gx, gy).rgb;
    } else {
      // nine reads across the blur and the fringe together: red counts the ones on one side, blue the ones on the other
      float br = e * 0.009, reach = br + abs(ca.x);
      vec3 acc = vec3(0.0), sum = vec3(0.0);
      for (int k = -4; k <= 4; k++) {
        float x = float(k) / 4.0 * reach;
        vec3 w = clamp((br - abs(vec3(x) - vec3(ca.x, 0.0, -ca.x))) / (reach * 0.25) + 0.5, 0.0, 1.0);
        acc += textureGrad(map, uv + vec2(x, x * 0.35 * side), gx, gy).rgb * w; sum += w;
      }
      col = acc / max(sum, vec3(0.001));
    }
    // a video frame reaches the shader still sRGB-encoded (a picture does not), so decode it here
    if (uVideo > 0.5) col = mix(pow(col * 0.9478672986 + 0.0521327014, vec3(2.4)), col * 0.0773993808, vec3(lessThanEqual(col, vec3(0.04045))));
    // the title bar, drawn once per window on a canvas; its lower edge is smoothed over one pixel
    float edge = 1.0 - BAR, up = smoothstep(edge - w1, edge + w1, vUv.y);
    if (up > 0.0) {
      bar = vec3(textureGrad(uBar, buv + ca, bx, by).r, textureGrad(uBar, buv, bx, by).g, textureGrad(uBar, buv - ca, bx, by).b);
      col = mix(col, bar, up);
    }
    // hairline round the window, then the falloff into the dark
    float rim = 1.0 - smoothstep(0.0, 0.006, abs(d + 0.003));
    col = mix(col, vec3(0.09), rim * 0.6);
    col *= mix(1.0, 0.34, e);
    outColor = vec4(mix(pow(col, vec3(0.41666)) * 1.055 - 0.055, col * 12.92, vec3(lessThanEqual(col, vec3(0.0031308)))), alpha);
  }`;

// a Mac window's dark title bar: the three lights, the arrows, the address
function bar(url: string) {
  const c = document.createElement("canvas"), w = 2048, h = 72;   // 1.6 : 0.056
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#3a3a3c"); g.addColorStop(1, "#2c2c2e");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(0, h - 2, w, 2);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((f, k) => {
    x.fillStyle = f; x.beginPath(); x.arc(46 + k * 40, h / 2, 12, 0, 7); x.fill();
  });
  x.strokeStyle = "#8e8e93"; x.lineWidth = 4; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(206, 24); x.lineTo(194, 36); x.lineTo(206, 48); x.stroke();
  x.globalAlpha = 0.45; x.beginPath(); x.moveTo(248, 24); x.lineTo(260, 36); x.lineTo(248, 48); x.stroke(); x.globalAlpha = 1;
  x.fillStyle = "#1c1c1e"; x.beginPath(); x.roundRect(w / 2 - 330, 13, 660, 46, 13); x.fill();
  x.fillStyle = "#d1d1d6"; x.font = "500 25px -apple-system, 'Geist Variable', 'Segoe UI', sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(url, w / 2, h / 2 + 2);
  return c;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const picture = async (src: string) => createImageBitmap(await (await fetch(src)).blob(), { imageOrientation: "flipY" });

export function mountRing(host: HTMLElement, slides: Slide[], onTurn?: (front: number) => void) {
  const cv = document.createElement("canvas");
  // no "high-performance": waking the second graphics chip of an older MacBook freezes the page for a second
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
  const kit = gl && program(gl, VERT, FRAG);
  if (!gl || !kit) { host.dataset.fallback = "1"; return () => {}; }
  host.appendChild(cv);
  const lost = (e: Event) => { e.preventDefault(); host.dataset.fallback = "1"; };
  cv.addEventListener("webglcontextlost", lost);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = slides.length, N = L * 2; // every window sits on the drum twice, so the back is never empty
  const step = (Math.PI * 2) / N;
  const R = (W + GAP) / (2 * Math.sin(step / 2));
  const wrap = (k: number) => ((k % L) + L) % L;
  let dirty = true, dead = false;

  // a flat window, cut into strips so the drum can bend it
  const strip = new Float32Array((BENDS + 1) * 4);
  for (let i = 0; i <= BENDS; i++) strip.set([i / BENDS - 0.5, 0.5, i / BENDS - 0.5, -0.5], i * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
  const at0 = gl.getAttribLocation(kit.prog, "at"); gl.enableVertexAttribArray(at0); gl.vertexAttribPointer(at0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1i(kit.u("map"), 0); gl.uniform1i(kit.u("uBar"), 1);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  // shrunk smoothly: without mipmaps the thin lines in the films break up
  const texture = (film = false) => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, film ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso && !film) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };
  const fill = (t: WebGLTexture, src: TexImageSource, kind: number) => {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !(src instanceof ImageBitmap));
    gl.texImage2D(gl.TEXTURE_2D, 0, kind, gl.RGBA, gl.UNSIGNED_BYTE, src); if (!(src instanceof HTMLVideoElement)) gl.generateMipmap(gl.TEXTURE_2D);
  };

  type Win = { map?: WebGLTexture; film?: WebGLTexture; bar: WebGLTexture; v?: HTMLVideoElement; fresh: boolean; asked: boolean };
  const wins: Win[] = slides.map((s) => {
    const o: Win = { bar: texture(), fresh: false, asked: false };
    fill(o.bar, bar(s.url), gl.SRGB8_ALPHA8);
    if (s.video && !still) {
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.src = s.video;
      // from its first frame on, even while it waits: the still never shows once the film is there
      const tick = () => { if (dead) return; o.fresh = true; if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(tick); };
      v.addEventListener("loadeddata", tick, { once: true });
      v.addEventListener("seeked", () => { o.fresh = true; });
      o.v = v;
    }
    return o;
  });
  // the stills: the three in sight at once, the others when the page has settled
  const still3 = (k: number) => {
    const o = wins[wrap(k)]; if (o.asked) return; o.asked = true;
    picture(slides[wrap(k)].poster).then((im) => { if (!dead) { o.map = texture(); fill(o.map, im, gl.SRGB8_ALPHA8); dirty = true; } im.close(); }).catch(() => { o.asked = false; });
  };
  [0, 1, -1].forEach(still3);
  const later = window.setTimeout(() => slides.forEach((_, k) => still3(k)), 1800);

  // only the window in front plays, and the one it takes over from while the drum turns. A window
  // waits on its first frame until its turn, and goes back to it once out of sight
  function play(front: number, going?: number) {
    wins.forEach(({ v }, k) => {
      if (!v) return;
      if (k === wrap(front) || (going !== undefined && k === wrap(going))) { v.play().catch(() => {}); return; }
      v.pause();
      if (k === wrap(front + 1)) v.preload = "auto";
      if (k !== wrap(front - 1) && v.currentTime > 0) v.currentTime = 0;
    });
  }

  let far = 2, wide = 1, share = 0.66;
  function fit() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    // as sharp as the films themselves are, and never more pixels than an older chip can fill
    const d = Math.max(1, Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.5, Math.sqrt(4.6e6 / (w * h))));
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    wide = w / h;
    // the front window takes this share of the width: wide on a desktop, nearly all of a phone
    share = w < 700 ? 0.92 : w < 1100 ? 0.76 : 0.66;
    far = Math.max(W / (share * 2 * LENS * wide), H / (0.9 * 2 * LENS));   // never taller than 80% of the stage
    paint();   // at once, or a resize would show an empty drum for a moment
  }

  let at = 0, from = 0, t0 = performance.now(), turning = false;
  let py = 0, sy = 0;
  let raf = 0, visible = true, told = true;

  // while the drum rests only the film in front changes, so only that window is drawn again
  function paint(only = false) {
    if (dead) return;
    dirty = false;
    const mid = Math.round(at), half = Math.ceil(cv.width * (W / (far * 4 * LENS * wide)) * (1 + GAP / W / 2));
    if (only) { gl!.enable(gl!.SCISSOR_TEST); gl!.scissor((cv.width >> 1) - half, 0, half * 2, cv.height); } else gl!.disable(gl!.SCISSOR_TEST);
    gl!.viewport(0, 0, cv.width, cv.height); gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform4f(kit!.u("uCam"), R, far, 1 / (LENS * wide), 1 / LENS); gl!.uniform1f(kit!.u("uFocus"), share * 0.62);
    for (let i = 0; i < N; i++) {
      const a = (i - at) * step; if (Math.cos(a) < 0.3 || (only && i !== ((mid % N) + N) % N)) continue;   // round the back
      const o = wins[i % L], map = o.film ?? o.map; if (!map) continue;
      gl!.uniform2f(kit!.u("uTurn"), a, sy * 0.012); gl!.uniform1f(kit!.u("uVideo"), o.film ? 1 : 0);
      gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, o.bar);
      gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, map);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, (BENDS + 1) * 2);
    }
  }
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  fit();
  play(0);

  const onMove = (e: PointerEvent) => { py = (e.clientY / window.innerHeight - 0.5) * 2; };
  window.addEventListener("pointermove", onMove, { passive: true });

  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    if (!still) {
      const dt = now - t0, here = wrap(Math.round(at));
      if (!turning && dt > (slides[here].hold ?? HOLD)) {
        turning = true; from = at; t0 = now;
        play(Math.round(from) + 1, Math.round(from)); told = false; still3(Math.round(from) + 2);
      }
      else if (turning) {
        const k = Math.min(1, dt / TURN);
        at = from + ease(k); dirty = true;
        // the photo changes its look as the new window reaches the middle, not before
        if (!told && k > 0.55) { told = true; onTurn?.(wrap(Math.round(from) + 1)); }
        if (k >= 1) { turning = false; at = Math.round(at); t0 = now; play(at); }
      }
    }
    // the pointer only tips the drum a touch up and down: it never turns it, so the front window stays dead centre
    if (Math.abs(py - sy) > 0.004) { sy += (py - sy) * 0.05; dirty = true; }
    let front = false;
    wins.forEach((o, k) => {
      if (!o.v || o.v.readyState < 2 || !(o.fresh || (!o.v.paused && !("requestVideoFrameCallback" in o.v)))) return;
      o.fresh = false; o.film ??= texture(true); fill(o.film, o.v, gl!.RGBA8);
      if (!turning && k === wrap(Math.round(at))) front = true; else dirty = true;
    });
    if (dirty) paint(); else if (front) paint(true);
    raf = requestAnimationFrame(frame);
  }

  // stop when the hero is off screen or the tab is hidden
  let seen = true;
  const wake = () => {
    visible = seen && !document.hidden;
    if (!visible) { wins.forEach(({ v }) => v?.pause()); return; }
    if (turning) play(Math.round(from) + 1, Math.round(from)); else play(Math.round(at));
    if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); }
  };
  const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; wake(); });
  io.observe(host);
  document.addEventListener("visibilitychange", wake);
  raf = requestAnimationFrame(frame);

  return () => {
    dead = true;
    cancelAnimationFrame(raf); clearTimeout(later);
    io.disconnect(); ro.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", wake);
    cv.removeEventListener("webglcontextlost", lost);
    wins.forEach(({ v }) => { if (v) { v.pause(); v.removeAttribute("src"); v.load(); } });
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cv.remove();
  };
}
