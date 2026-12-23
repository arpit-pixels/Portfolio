// a 5 x 7 pixel alphabet, one hex byte per column, lowest bit on top
const G: Record<string, string> = {
  " ": "0000", "!": "5f", "'": "0503", ",": "806030", "-": "080808", ".": "6060", "?": "0201590906",
  "0": "3e5149453e", "1": "427f40", "2": "7249494946", "3": "2141494d33", "4": "1814127f10", "5": "2745454539", "6": "3c4a494931", "7": "4121110907", "8": "3649494936", "9": "464949291e",
  A: "7c1211127c", B: "7f49494936", C: "3e41414122", D: "7f4141413e", E: "7f49494941", F: "7f09090901", G: "3e41415173", H: "7f0808087f", I: "417f41", J: "2040413f01", K: "7f08142241", L: "7f40404040", M: "7f021c027f",
  N: "7f0408107f", O: "3e4141413e", P: "7f09090906", Q: "3e4151215e", R: "7f09192946", S: "2649494932", T: "01017f0101", U: "3f4040403f", V: "1f2040201f", W: "3f4038403f", X: "6314081463", Y: "0304780403", Z: "6159494d43",
  a: "2054547840", b: "7f28444438", c: "3844444428", d: "384444287f", e: "3854545418", f: "087e0902", g: "18a4a49c78", h: "7f08040478", i: "447d40", j: "2040403d", k: "7f102844", l: "417f40", m: "7c04780478", n: "7c08040478",
  o: "3844444438", p: "fc18242418", q: "18242418fc", r: "7c08040408", s: "4854545424", t: "04043f4424", u: "3c4040207c", v: "1c2040201c", w: "3c4030403c", x: "4428102844", y: "4c9090907c", z: "4464544c44",
};
const cols = (ch: string) => (G[ch] ?? G["?"]).match(/../g)!.map((h) => parseInt(h, 16));
export const textWidth = (s: string) => [...s].reduce((w, ch) => w + cols(ch).length + 1, -1);

export function pixelText(c: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, k = 1) {
  c.fillStyle = col;
  for (const ch of s) {
    for (const b of cols(ch)) { for (let r = 0; r < 8; r++) if (b & (1 << r)) c.fillRect(x, y + r * k, k, k); x += k; }
    x += k;
  }
}
export function wrap(s: string, max: number) {
  const lines: string[] = [];
  for (const w of s.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && textWidth(`${last} ${w}`) <= max) lines[lines.length - 1] = `${last} ${w}`; else lines.push(w);
  }
  return lines;
}
