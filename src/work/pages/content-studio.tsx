// Content Studio: a hand of seven topics. Pick one and it deals itself out,
// then the deck folds into a film.
import { useState } from "react";
import { Shell } from "../Shell";
import { End, Film, Open, Pin, mix, seg, smooth } from "../kit";
import { PHONE } from "../../phone";

const D: [string, number][] = [["qwen-37-max", 5], ["chatgpt-1b-users", 6], ["openai-dreaming-v3", 5], ["china-295b-ai", 6], ["shazeer-openai", 5], ["microsoft-mai", 6], ["great-american-ai-act", 5]];
const src = (d: string, i: number) => `/shots/studio/${d}-${i}.webp`;
function Hand() {
  const [on, setOn] = useState<number | null>(null);
  return (
    <div className={"hand fill" + (on !== null ? " is-dealt" : "")}>
      {D.map(([d], i) => <button key={d} className={"hand-card" + (on === i ? " is-on" : "")} style={{ ["--k" as string]: i - 3 }} onClick={() => setOn(on === i ? null : i)} aria-label={`Deal the ${d.replaceAll("-", " ")} carousel`}><img src={src(d, 1)} alt="" /></button>)}
      {on !== null && <div className="deal" key={on} onClick={() => setOn(null)}>{[...Array(D[on][1])].map((_, i) => <img key={i} src={src(D[on][0], i + 1)} alt="" style={{ ["--n" as string]: i - (D[on][1] - 1) / 2, animationDelay: `${i * 80}ms` }} />)}</div>}
    </div>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open className="hand-open" title={<>Pick a <span className="tone">topic.</span></>} hint="It deals the whole carousel."><Hand /></Open>
      <Pin h={380} className="fold" draw={(p, st) => {
        const k = smooth(seg(p, 0.1, 0.5)), z = smooth(seg(p, 0.55, 0.85));
        st.querySelectorAll<HTMLElement>("img").forEach((e, i) => { const n = i - 2; e.style.transform = `translate(-50%,-50%) translate3d(${mix(n * (PHONE ? 13 : 21), 0, k)}vw,0,0) rotate(${mix(n * 4, 0, k)}deg) rotateY(${k * 180}deg)`; e.style.opacity = k > 0.5 ? "0" : "1"; });
        const f = st.querySelector<HTMLElement>(".fold-film")!; f.style.opacity = k > 0.5 ? "1" : "0"; f.style.transform = `translate(-50%,-50%) rotateY(${(1 - k) * -180}deg) scale(${1 + z * 0.35})`;
        st.querySelector<HTMLElement>(".fold-say")!.style.opacity = String(seg(p, 0.6, 0.75));
      }}>
        {[1, 2, 3, 4, 5].map((i) => <img key={i} src={src("qwen-37-max", i)} alt="" />)}
        <div className="fold-film"><Film src="/shots/studio/studio-qwen.mp4" poster={src("qwen-37-max", 1)} /></div>
        <p className="big fold-say">Same story.<br />Now it moves.</p>
      </Pin>
      <Pin h={240} className="anime" draw={(p, st) => { st.querySelector<HTMLElement>("video")!.style.transform = `scale(${mix(PHONE ? 0.88 : 1.25, 1, smooth(p))})`; }}>
        <Film src="/shots/studio/studio-anime.mp4" poster={PHONE ? "/m/shots/studio/studio-anime.jpg" : "/shots/studio/poster-anime.webp"} /><p className="big">It even learned to feel.</p>
      </Pin>
      <End id="content-studio" role="Brand system, image, voice, motion and the quality gate, built end to end, 2026." link={["Watch the channel", "https://www.youtube.com/@appydecodes"]} />
    </Shell>
  );
}
