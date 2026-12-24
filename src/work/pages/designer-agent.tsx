// Designer Agent: watch it build a screen, get corrected and remember.
import { Shell } from "../Shell";
import { seg, rnd, say, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Proof, List } from "../story";
import { PHONE } from "../../phone";
import { Draws } from "../heroes/Draws";

const LINK: [string, string] = ["See what it built", "https://github.com/arpityadav-bst/wsup-screen-library"];

export default function Page() {
  return (
    <Shell>
      <Open className="draws-open" title={<>Teach it <span className="tone">taste.</span></>} hint="An AI design apprentice. It draws, I correct, it never forgets." link={LINK}><Draws /></Open>
      <Intro facts={[["My own agent", "Built and trained by me"], ["2026", "22+ working sessions"], ["8 files", "It reads before it draws"], ["250+ decisions", "Written down, with the reason"]]}>
        AI can draw a screen in a minute. It just has no taste. So I built an agent that works the way a junior designer does: it tries, I correct it, and every correction becomes a rule it keeps.
      </Intro>
      <Part title={<>Try. Check. <span className="tone">Remember.</span></>} text="The loop runs every session, on every screen."><List items={[["It reads first.", "The taste file, the past decisions, and what went wrong last time."], ["It builds, then marks its own work.", "Eight checks, from spacing to one main button per screen. I only see what passes."], ["It writes the lesson down.", "My correction becomes a rule, with the reason. 60+ so far."]]} /></Part>
      <Pin h={210} className="marks" draw={(p, st) => {
        const left = Math.round(22 - 16 * seg(p, 0.15, 0.75));
        st.querySelectorAll<HTMLElement>(".mark").forEach((m, i) => { m.style.transform = `translate(-50%,-50%) scale(${i < left ? 1 : 0})`; });
        say(st.querySelector(".marks-n")!, String(left));
      }}>
        <img src={PHONE ? "/m/shots/wsup/profile.webp" : "/shots/wsup/profile-desktop.webp"} alt="" />
        {[...Array(22)].map((_, i) => <i key={i} className="mark" style={{ left: `${14 + rnd(i) * 72}%`, top: `${PHONE ? 34 + rnd(i + 40) * 26 : 18 + rnd(i + 40) * 64}%` }} />)}
        <p className="big"><b className="marks-n">22</b> corrections</p>
      </Pin>
      <Part title={<>What it drew, once it <span className="tone">knew.</span></>} text="Real screens of a real product, in code, from the same parts a person would use.">
        <Grid><Pic n="wsup/profile" pat="38% 0" kind="site" r="16 / 9" at="50% 0" /><Pic n="wsup/tokens" pat="35% 0" s={6} kind="site" r="16 / 10" at="0 0" />{!PHONE && <Pic n="wsup/patterns" s={6} kind="site" r="16 / 10" at="0 0" d={1} />}</Grid>
      </Part>
      <Proof items={[["12x", "faster: 4 hours a screen became 20 minutes"], ["22 to 6", "corrections in a session"], ["60+", "rules of taste, in its own words"]]} />
      <End id="designer-agent" role="Architecture, knowledge files, prompts and every correction, 2026. Built with Claude Code and the Figma MCP." link={LINK} />
    </Shell>
  );
}
