// The three rules every video has to pass, drawn.
import type { CSSProperties } from "react";

export const Fixes = () => (
  <div className="ch-fix">
    <figure data-rise><div className="ch-art ch-card"><b>How long is the internet cable under the sea?</b><span>People watch it.</span><span>People search for it.</span></div><h3>No topic without proof.</h3><p>A topic needs two kinds of proof that people want it, before a word is written.</p></figure>
    <figure data-rise style={{ "--d": 1 } as CSSProperties}><div className="ch-art ch-tiles" role="img" aria-label="One video in a row of twelve held back">{[...Array(12)].map((_, i) => <i key={i} className={i === 7 ? "is-held" : ""} />)}</div><h3>Three fresh pairs of eyes.</h3><p>A viewer, a bug hunter and a fact checker watch every video. One real fault, and it goes back.</p></figure>
    <figure data-rise style={{ "--d": 2 } as CSSProperties}><div className="ch-art ch-clip"><span>The first two seconds</span><div><i /></div></div><h3>A strong start.</h3><p>People decide in two seconds. So the first two get more work than any other.</p></figure>
  </div>
);
