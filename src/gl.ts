// The little WebGL this site needs, instead of a 3D library: compile a program, and draw
// a cloud of points whose every movement happens on the graphics chip.
export function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const prog = gl.createProgram()!;
  for (const [kind, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(kind)!; gl.shaderSource(s, src.trim()); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const found = new Map<string, WebGLUniformLocation | null>();
  return { prog, u: (n: string) => { if (!found.has(n)) found.set(n, gl.getUniformLocation(prog, n)); return found.get(n)!; } };
}

export type Values = Record<string, number | number[]>;
/** Points for a canvas. `each` floats belong to every point and arrive in the shader as `vec4 a` and
    `vec4 b`. The colour the shader writes must be multiplied by its own alpha. */
export function points(cv: HTMLCanvasElement, vert: string, frag: string) {
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false }), kit = gl && program(gl, "#version 300 es\nin vec4 a, b;\n" + vert, "#version 300 es\nprecision mediump float;\nout vec4 o;\n" + frag);
  if (!gl || !kit) return null;
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  ["a", "b"].forEach((n, k) => { const l = gl.getAttribLocation(kit.prog, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, k * 16); });
  let n = 0;
  return {
    data(d: Float32Array) { n = d.length / 8; gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); },
    picture(src: TexImageSource) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); },
    draw(v: Values) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      for (const k in v) { const x = v[k], l = kit.u(k); if (typeof x === "number") gl.uniform1f(l, x); else if (x.length === 2) gl.uniform2fv(l, x); else gl.uniform3fv(l, x); }
      if (n) gl.drawArrays(gl.POINTS, 0, n);
    },
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
