// What people watched, drawn straight from YouTube Studio on 24 December 2026: his own four channels.
import type { CSSProperties } from "react";
import { CHANNELS } from "../heroes/Channels";

const by = (id: string) => CHANNELS.find((c) => c.id === id)!;
// views on each day, 26 November to 22 December 2026
const DAYS: [string, number[]][] = [
  ["nani", [1253, 20, 1224, 629, 2724, 3942, 2686, 1214, 1379, 1846, 103, 1930, 2254, 3243, 1124, 46, 21, 19, 6, 14, 203, 317, 638, 2228, 1814, 53, 24]],
  ["spotlight", [0, 1034, 2358, 2102, 2119, 1142, 3065, 2713, 2395, 1647, 146, 725, 317, 248, 51, 15, 10, 16, 17, 12, 35, 294, 612, 770, 209, 37, 17]],
  ["block", [0, 1134, 544, 460, 216, 904, 1326, 37, 3432, 649, 367, 125, 60, 159, 612, 92, 1, 1, 3, 0, 5, 1, 4, 0, 0, 0, 22]],
  ["redpen", [362, 94, 302, 254, 282, 152, 199, 470, 233, 1311, 175, 140, 103, 114, 78, 52, 66, 70, 49, 40, 107, 374, 892, 569, 168, 80, 56]],
];
const TOP = 3942, sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const Days = () => (
  <div className="ch-days">
    {DAYS.map(([id, d]) => <div key={id} className="ch-row" data-rise style={{ "--c": by(id).hi } as CSSProperties}>
      <p>{by(id).name}</p>
      <div className="ch-bars" role="img" aria-label={`${by(id).name}: ${sum(d).toLocaleString("en")} views in 27 days`}>{d.map((v, i) => <i key={i} style={{ "--h": `${(v / TOP) * 100}%` } as CSSProperties} />)}</div>
      <strong>{sum(d).toLocaleString("en")}</strong>
    </div>)}
    <div className="ch-row ch-foot" aria-hidden="true"><span /><div><span style={{ gridColumn: "1 / 6" }}>26 Nov</span><span style={{ gridColumn: "16 / 22", textAlign: "center" }}>Nothing new</span><span style={{ gridColumn: "23 / 28", textAlign: "right" }}>22 Dec</span></div><span /></div>
  </div>
);

// every Short since 1 December: the day it went out, and its views by 22 December
const SPOT = [[1, 506], [1, 486], [1, 183], [2, 97], [2, 1276], [2, 1503], [3, 426], [3, 1011], [3, 1081], [4, 153], [4, 967], [4, 1111], [5, 564], [5, 211], [5, 912], [6, 24], [7, 292], [7, 245], [7, 315], [8, 57], [8, 74], [8, 185], [9, 90], [9, 56], [17, 240], [17, 38], [18, 868], [18, 54], [19, 12], [19, 389], [20, 172], [20, 83]];
const BLOCK = [[1, 3], [1, 0], [1, 1017], [2, 1], [2, 1], [2, 1209], [3, 6], [3, 2], [3, 1], [4, 1589], [4, 2318], [4, 228], [5, 3], [5, 1], [5, 245], [6, 3], [6, 2], [6, 216], [7, 1], [7, 0], [7, 2], [8, 0], [8, 1], [8, 0], [9, 64], [9, 32], [9, 177], [10, 632], [17, 0], [17, 2]];
const Dots = ({ id, d, children }: { id: string; d: number[][]; children: string }) => (
  <figure className="ch-dots" data-rise style={{ "--c": by(id).hi } as CSSProperties}>
    <div className="ch-plot"><div className="ch-in" role="img" aria-label={`Views of every ${by(id).name} Short since 1 December`}>
      {[1000, 2000].map((v) => <em key={v} style={{ "--y": `${(v / 2400) * 100}%` } as CSSProperties}>{v.toLocaleString("en")}</em>)}<em style={{ "--y": "0%" } as CSSProperties} />
      {d.map(([day, v], i) => { const k = d.slice(0, i).filter((q) => q[0] === day).length; return <i key={i} style={{ "--x": `${((day - 1 + k * 0.3) / 20) * 100}%`, "--y": `${(v / 2400) * 100}%` } as CSSProperties} />; })}
      {[1, 6, 17].map((x) => <span key={x} style={{ "--x": `${((x - 1) / 20) * 100}%` } as CSSProperties}>{x} Dec</span>)}
    </div></div>
    <figcaption><b>{by(id).name}</b> {children}</figcaption>
  </figure>
);
export const Quiet = () => (
  <div className="ch-two">
    <Dots id="spotlight" d={SPOT}>The middle Short went from 564 views to 90 in one week.</Dots>
    <Dots id="block" d={BLOCK}>A few flew past 1,000. Most never reached ten.</Dots>
  </div>
);

export const Fixes = () => (
  <div className="ch-fix">
    <figure data-rise><div className="ch-art ch-card"><b>How long is the internet cable under the sea?</b><span>People watch it. One Short on it got 442 times that channel's usual views.</span><span>People search for it.</span></div><h3>No topic without proof.</h3><p>Most playlists ran on lists written on day one. Now a topic needs two kinds of proof that people want it, before a word is written.</p></figure>
    <figure data-rise style={{ "--d": 1 } as CSSProperties}><div className="ch-art ch-tiles" role="img" aria-label="Nine of twelve videos held back">{[...Array(12)].map((_, i) => <i key={i} className={[1, 6, 10].includes(i) ? "" : "is-held"} />)}</div><h3>Blockers, not polish.</h3><p>On the first daily run my reviewers held back 9 of 12 new videos over small things. Now only a real fault stops one: a covered face, a wrong fact, broken sound.</p></figure>
    <figure data-rise style={{ "--d": 2 } as CSSProperties}><div className="ch-art ch-clip"><span>The first two seconds</span><div><i /></div></div><h3>Fewer, with a better start.</h3><p>More uploads did not bring more views. The numbers point to one video a day on the two quiet channels, with stronger first seconds.</p></figure>
  </div>
);
