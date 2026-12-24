// Designer Agent: watch it build a screen, get corrected and remember. Then the second half:
// it broke its own rules, so the rules became checks, and one brain learned three products.
import "../../styles/pages/designer-agent.css";
import { Shell } from "../Shell";
import { seg, rnd, say, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Proof, List, Compare } from "../story";
import { Go } from "../../router";
import { PHONE } from "../../phone";
import { Draws } from "../heroes/Draws";
import { Check } from "./designer-agent-parts";

const LINK: [string, string] = ["See what it built", "https://github.com/arpityadav-bst/wsup-screen-library"];

export default function Page() {
  return (
    <Shell>
      <Open className="draws-open" title={<>Teach it <span className="tone">taste.</span></>} hint="An AI design apprentice. It draws, I correct, it writes the lesson down." link={LINK}><Draws /></Open>
      <Intro facts={[["My own agent", "Built and trained by me"], ["2026", "March to August"], ["Three products", "WSUP, now.gg and BlueAI"], ["Hours became minutes", "For the first draft of a screen"]]}>
        AI can draw a screen in a minute. It just has no taste. So I built an agent that works the way a junior designer does: it tries, I correct it, and every correction becomes a rule it can read next time.
      </Intro>
      <Part title={<>Try. Check. <span className="tone">Remember.</span></>} text="The loop runs every session, on every screen."><List items={[["It reads first.", "The taste file, the past decisions, and what went wrong last time."], ["It builds, then marks its own work.", "Eight checks, from spacing to one main button per screen. It fixes what it can see. I catch the rest."], ["It writes the lesson down.", "My correction becomes a rule, with the reason beside it."]]} /></Part>
      <Pin h={210} className="marks" draw={(p, st) => {
        const left = Math.round(22 - 16 * seg(p, 0.15, 0.75));
        st.querySelectorAll<HTMLElement>(".mark").forEach((m, i) => { m.style.transform = `translate(-50%,-50%) scale(${i < left ? 1 : 0})`; });
        say(st.querySelector(".marks-n")!, String(left));
      }}>
        <img src={PHONE ? "/m/shots/wsup/profile.webp" : "/shots/wsup/profile-desktop.webp"} alt="" />
        {[...Array(22)].map((_, i) => <i key={i} className="mark" style={{ left: `${14 + rnd(i) * 72}%`, top: `${PHONE ? 34 + rnd(i + 40) * 26 : 18 + rnd(i + 40) * 64}%` }} />)}
        <p className="big da-count"><span><b className="marks-n">22</b> corrections</span><small>One screen, over four sessions.</small></p>
      </Pin>
      <Part title={<>What it drew, once it <span className="tone">knew.</span></>} text="Real screens of a real product, in code, from the same parts a person would use.">
        <Grid><Pic n="wsup/profile" pat="38% 0" kind="site" r="16 / 9" at="50% 0" /><Pic n="wsup/tokens" pat="35% 0" s={6} kind="site" r="16 / 10" at="0 0" />{!PHONE && <Pic n="wsup/patterns" s={6} kind="site" r="16 / 10" at="0 0" d={1} />}</Grid>
      </Part>
      <Part title={<>It caught its <span className="tone">own mistake.</span></>} text="On a computer, its first try let the picture fill the whole card. The story, the tags and both buttons were gone. It took a screenshot, saw the problem and fixed it before I looked. Drag to compare. The first try is redrawn from its notes.">
        <Compare a="designer-agent/first-try" b="wsup/agent" says={["First try", "Now"]} />
      </Part>
      <Part title={<>It wrote the rule. <span className="tone">Then broke it.</span></>} text="It read every rule before it started, then missed them while it worked. Five sessions in a row. Writing more rules did not help. So on BlueAI, the rules that can be measured became checks a computer runs. A note can be forgotten. A failed check cannot.">
        <Check />
      </Part>
      <Part title={<>One brain. <span className="tone">Three tastes.</span></>} text="How to check good work is the same everywhere, so that part is shared. Taste is not. Each product has its own notebook, kept apart from the others.">
        <div className="da-brain" data-rise><p>One shared brain: read first, build, check, write it down.</p><i /><i /><i /></div>
        <Grid className="films">
          <Pic n="wsup/explore" pat="62% 0" s={4} kind="site" r="16 / 10" note={<><b>WSUP</b> Slim, dark, made for the phone first.</>} />
          <Pic n="nowgg/home" pat="30% 0" s={4} kind="site" r="16 / 10" d={1} note={<><b>now.gg</b> Packed with games. Pink saved for what you press.</>} />
          <Pic n="designer-agent/blueai" pat="88% 50%" s={4} kind="site" r="16 / 10" d={2} note={<><b>BlueAI</b> A calm helper in a slim side panel. <Go to="/work/blueai-app" className="da-link">See the app</Go></>} />
        </Grid>
      </Part>
      <Proof items={[["60+", "working sessions, across three products"], ["400+", "design decisions written down for WSUP alone, each with its reason"], ["1", "shared brain, so each lesson about craft helps all three"]]} />
      <End id="designer-agent" role="Architecture, knowledge files, prompts and every correction, 2026. Built with Claude Code and the Figma MCP." link={LINK} />
    </Shell>
  );
}
