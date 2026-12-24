// Trailer Breakdown Generator: loose shots fly into a timeline, and then the
// scroll wheel is the playhead.
import { useEffect, useRef } from "react";
import { Shell } from "../Shell";
import { mix, seg, smooth, rnd, Pin, End } from "../kit";
import { Intro, Part, Pic, Grid, List } from "../story";
import { lite, PHONE } from "../../phone";

const N = 12;
function Cut() {
  const v = useRef<HTMLVideoElement>(null), want = useRef(0), wide = useRef(0);
  useEffect(() => { const el = v.current!; const next = () => { if (Math.abs(el.currentTime - want.current) > 0.05) el.currentTime = want.current; }; el.addEventListener("seeked", next); return () => el.removeEventListener("seeked", next); }, []);
  return (
    <Pin h={430} className="cut" draw={(p, st, t) => {
      const q = (c: string) => st.querySelector<HTMLElement>(c)!, w = window.innerWidth, h = window.innerHeight;
      const join = smooth(seg(p, 0.06, 0.3)), run = seg(p, 0.34, 0.98), tw = Math.max(150, w / 7), full = N * (tw + 4);
      // the film is fetched when he starts to scroll, a good while before it is seen, and not with the page
      const el = v.current!; if (p > 0.004 && el.preload !== "auto") { el.preload = "auto"; el.load(); }
      const shots = st.querySelectorAll<HTMLElement>(".shot"); if (wide.current !== tw) { wide.current = tw; shots.forEach((e) => { e.style.width = `${tw}px`; }); }
      shots.forEach((e, i) => {
        const k = smooth(seg(join, i * 0.03, 0.65 + i * 0.03)), a = i * 2.4;
        const x0 = Math.cos(a) * w * (0.24 + rnd(i) * 0.2), y0 = Math.sin(a) * h * (0.2 + rnd(i + 3) * 0.17) + Math.sin(t / 1300 + i) * 10;
        const x1 = i * (tw + 4) + tw / 2 - run * full, y1 = h / 2 - tw * 0.38 - (h < 500 ? 12 : PHONE ? 64 : 28);
        const s = mix(1.5 + rnd(i + 6) * 0.7, 1, k);
        e.style.transform = `translate(-50%,-50%) translate3d(${mix(x0, x1, k)}px,${mix(y0, y1, k)}px,0) rotate(${mix((rnd(i + 1) - 0.5) * 26, 0, k)}deg) scale(${s})`;
      });
      q(".open-copy").style.opacity = String(1 - seg(p, 0.04, 0.14)); q(".cut-film").style.opacity = String(seg(p, 0.16, 0.26)); q(".cut-head").style.opacity = String(seg(p, 0.2, 0.28));
      if (el.duration) { want.current = Math.min(el.duration - 0.05, run * el.duration); if (!el.seeking && Math.abs(el.currentTime - want.current) > 0.05) el.currentTime = want.current; }
    }}>
      <div className="cut-film"><video ref={v} src={lite("/shots/breakdown/cut.mp4")} poster="/shots/breakdown/cut.webp" muted playsInline preload="none" /></div>
      {[...Array(N)].map((_, i) => <img key={i} className="shot" src={`/shots/breakdown/s${i + 1}.webp`} alt="" />)}
      <i className="cut-head" />
      <div className="open-copy"><h1>Your scroll is<br />the <span className="tone">edit.</span></h1><p>Keep going. The shots will find their place.</p></div>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Cut />
      <Intro link={["See it on GitHub", "https://github.com/arpityadav-bst/gameplay-trailer-breakdown-generator"]} facts={[["My own engine", "Open source"], ["2026", "Works for any game"], ["Hinglish", "The voice it speaks in"], ["3 stops", "Where a person decides"]]}>
        A game trailer goes in. A finished breakdown video comes out: researched, written, voiced and cut like a person who loves the game did it.
      </Intro>
      <Part title={<>First it watches, <span className="tone">properly.</span></>} text="Every shot is found, named and kept in a list, so the editor never has to guess what is in the film.">
        <Grid className="shots">{[1, 3, 4, 5, 6, 8, 10, 11].map((i) => <Pic key={i} n={`breakdown/s${i}`} s={3} half r="16 / 9" d={i % 4} />)}</Grid>
      </Part>
      <Part title={<>Then it edits like it <span className="tone">cares.</span></>} text="Each rule began as a mistake I saw. Now a check stops the film if one is broken."><List items={[["Never cut mid scene.", "A shot is slowed to fit the line. It is not chopped."], ["Never spoil the monster.", "The big reveal waits for its moment."], ["Never repeat a shot.", "If you saw it once, you will not see it again."], ["Never miss the beat.", "The picture lands on the word that names it."]]} /></Part>
      <Part side flip title={<>A person still <span className="tone">decides.</span></>} text="It stops three times: after the research, before the voice is recorded, and before the film is called done."><Pic n="breakdown/s6" r="16 / 10" /></Part>
      <End id="breakdown" role="Engine, editing rules, Hinglish voice and the open source release, 2026. Footage: Marvel's Wolverine trailer." link={["See it on GitHub", "https://github.com/arpityadav-bst/gameplay-trailer-breakdown-generator"]} />
    </Shell>
  );
}
