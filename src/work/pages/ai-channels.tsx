// Four AI channels: one stage, four worlds.
import { type CSSProperties } from "react";
import "../../styles/pages/ai-channels.css";
import { Shell } from "../Shell";
import { seg, smooth, Pin, Film, Open, End } from "../kit";
import { Intro, Part, Grid, List, Proof, Drift } from "../story";
import { PHONE } from "../../phone";
import { Channels, CHANNELS, channelsHint } from "../heroes/Channels";
import { Fixes } from "./ai-channels-parts";

// the whole production meeting
function Typed() {
  const W = "run today";
  return (
    <Pin h={210} className="typed" draw={(p, st, t) => {
      const n = Math.round(seg(p, -0.12, 0.4) * W.length), go = smooth(seg(p, 0.6, 0.95));
      const e = st.querySelector<HTMLElement>("p")!; if (e.firstChild!.textContent !== W.slice(0, n)) e.firstChild!.textContent = W.slice(0, n); e.style.opacity = String(1 - seg(p, 0.52, 0.66));
      st.querySelector<HTMLElement>("p i")!.style.opacity = Math.floor(t / 420) % 2 ? "1" : "0";
      st.querySelectorAll<HTMLElement>("img").forEach((m, i) => { const a = i * 0.785 + go * 0.8, d = go * (PHONE ? 16 + (i % 3) * 6 : 26 + (i % 3) * 9); m.style.transform = `translate(-50%,-50%) translate3d(${Math.cos(a) * d}vw,${Math.sin(a) * d * (PHONE ? 1.05 : 0.75)}vh,0) rotate(${(i % 2 ? 1 : -1) * go * 14}deg) scale(${go})`; });
    }}>
      {[...Array(8)].map((_, i) => <img key={i} src={`/c/channels/${["nani1", "block1", "spotlight2", "redpen0", "nani4", "block7", "spotlight5", "redpen9"][i]}.webp`} alt="" />)}
      <p>{" "}<i /></p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open className="chan-open" title={<>Four channels.<br />No <span className="tone">crew.</span></>} hint={channelsHint}><Channels /></Open>
      <Intro facts={[["My own channels", "Ideas, art, agents and rules"], ["2026", "All four live on YouTube"], ["Four audiences", "Each with its own look"], ["Three reviewers", "Who never saw it being made"]]}>
        What if a whole TV network was one person and a team of agents? I gave four channels a look, a voice and a rulebook. Then I stopped making the videos and started directing them.
      </Intro>
      <Typed />
      <Part title={<>Four worlds that never <span className="tone">mix.</span></>} text="Each channel has its own art, its own voice and one audience. You should know which one you are on with the sound off.">
        <Grid className="films">{CHANNELS.map((c, i) => <figure key={c.id} className="pic half" data-rise style={{ "--s": 3, "--d": i } as CSSProperties}><div className="pic-in" style={{ aspectRatio: "9 / 16" }}><Film src={`/shots/channels/${c.id}.mp4`} poster={`/shots/channels/${c.id}.jpg`} /></div><figcaption><b>{c.name}</b> {c.line}<br /><a className="watch" href={c.url} target="_blank" rel="noreferrer">Watch on YouTube</a></figcaption></figure>)}</Grid>
      </Part>
      <Part side title={<>Two words start <span className="tone">the day.</span></>} text="I type “run today”. The agents do the making. Nothing goes up until I say so."><List items={[["They pick.", "What is new, matched with what people want."], ["They make.", "Script, art, voice, music."], ["They judge.", "A viewer, a bug hunter and a fact checker, all seeing it for the first time."], ["I give the word.", "A short report comes to me. I say upload, and they schedule it."]]} /></Part>
      <Part title={<>From zero to <span className="tone">70,000 views.</span></>} text="The first four weeks, starting from nothing. Four channels, four audiences, one person." />
      <Proof items={[["154", "Shorts published in four weeks"], ["30K+", "views on Nani Ne Kaha alone"], ["22K+", "views on Spotlight Soch"]]} />
      <Part title={<>Every video has to <span className="tone">earn its place.</span></>} text="The rules the agents follow before anything goes up."><Fixes /></Part>
      <Drift n={["channels/block", "channels/nani", "channels/spotlight"]} w="120vw" />
      <End id="ai-channels" role="Channel ideas, art direction, agents, review rules and the daily run, 2026." />
    </Shell>
  );
}
