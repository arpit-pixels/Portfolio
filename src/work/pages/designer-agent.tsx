// Designer Agent: you are the art director. Click what is wrong; the agent
// fixes it, writes the rule down, and never does it again.
import { useState } from "react";
import { Shell } from "../Shell";
import { seg, rnd, say, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Proof, List } from "../story";
import { PHONE } from "../../phone";

const FLAWS = [
  { id: "colour", rule: "Never a colour that is not a token." },
  { id: "title", rule: "Body text never shouts over the title." },
  { id: "pad", rule: "Card padding is 24. Every side." },
  { id: "button", rule: "One primary button per card." },
];
const CAST: [string, string][] = [["c5", "Duke"], ["c1", "Luna"], ["c3", "Kai"], ["c7", "Rei"], ["c9", "Nova"], ["c10", "Finn"], ["c14", "Mika"], ["c16", "Ash"]];
function Card({ ok, mini, who = 0, hit }: { ok: string[]; mini?: boolean; who?: number; hit?: (id: string) => void }) {
  const c = (id: string) => (ok.includes(id) ? "" : ` bad-${id}`);
  const on = (id: string) => (hit && !ok.includes(id) ? { onClick: () => hit(id), role: "button", tabIndex: 0, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter") hit(id); }, "data-hot": "" } : {});
  return (
    <div className={"ui" + (mini ? " ui--mini" : "") + c("pad")} aria-label={mini ? undefined : "A card with design mistakes"}>
      <div className={"ui-pic" + c("pad")} {...on("pad")}><img src={`/shots/wsup/${CAST[who][0]}.webp`} alt="" /></div>
      <h3 className={c("title")} {...on("title")}>{CAST[who][1]}</h3>
      <p className={c("title")} {...on("title")}>Brooding. Mysterious. Never late.</p>
      <div className="ui-row"><b className={c("colour")} {...on("colour")}>Chat</b><b className={"two" + c("button")} {...on("button")}>Follow</b></div>
    </div>
  );
}
function Teach() {
  const [ok, setOk] = useState<string[]>([]);
  const done = ok.length === FLAWS.length;
  return (
    <div className={"teach" + (done ? " is-done" : "")}>
      <Card ok={ok} hit={(id) => setOk((o) => (o.includes(id) ? o : [...o, id]))} />
      <div className="teach-file" aria-live="polite">
        <strong>taste.md</strong>
        {ok.map((id, i) => <p key={id}><i>{i + 1}</i>{FLAWS.find((f) => f.id === id)!.rule}</p>)}
        {!done && <p className="wait">Waiting for your eye</p>}
      </div>
      {done && <div className="teach-more" aria-hidden="true">{[...Array(8)].map((_, i) => <div key={i} style={{ animationDelay: `${i * 90}ms` }}><Card ok={FLAWS.map((f) => f.id)} mini who={i} /></div>)}</div>}
    </div>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open className="teach-open" title={<>Teach it <span className="tone">taste.</span></>} hint="Four things are wrong with this card. Click them."><Teach /></Open>
      <Intro link={["See what it built", "https://github.com/arpityadav-bst/wsup-screen-library"]} facts={[["My own agent", "Built and trained by me"], ["2026", "22+ working sessions"], ["8 files", "It reads before it draws"], ["250+ decisions", "Written down, with the reason"]]}>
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
      <End id="designer-agent" role="Architecture, knowledge files, prompts and every correction, 2026. Built with Claude Code and the Figma MCP." link={["See what it built", "https://github.com/arpityadav-bst/wsup-screen-library"]} />
    </Shell>
  );
}
