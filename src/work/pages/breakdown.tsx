// Trailer Breakdown Generator: a real film on its editing desk, then the day it was wrong.
import { useRef, type CSSProperties } from "react";
import "../../styles/pages/breakdown.css";
import { Shell } from "../Shell";
import { clamp, calm, Draw, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, List, Compare } from "../story";
import { Desk, deskHint } from "../heroes/Desk";
import { PHONE } from "../../phone";
import { theme } from "../../theme/theme";

const LINK: [string, string] = ["See it on GitHub", "https://github.com/arpityadav-bst/gameplay-trailer-breakdown-generator"];

/** One tick for every lesson the engine has written down. They light up as you scroll past. */
const LESSONS = 573;
function Wall() {
  const box = useRef<HTMLDivElement>(null);
  const lit = () => { const r = box.current!.getBoundingClientRect(), v = window.innerHeight; return calm() ? LESSONS : Math.round(clamp((v * 0.98 - r.top) / (v * 0.55)) * LESSONS); };
  return (
    <div className="bd-wall" ref={box} role="img" aria-label="573 ticks, one for every lesson">
      <Draw only={() => lit() + theme().accent} draw={(c, w, h) => {
        const cols = PHONE ? 48 : 96, rows = Math.ceil(LESSONS / cols), x = w / cols, y = h / rows, n = lit();
        for (let i = 0; i < LESSONS; i++) { c.fillStyle = i < n ? theme().accent : "rgba(255,255,255,0.13)"; c.fillRect((i % cols) * x, Math.floor(i / cols) * y, Math.max(2, x * 0.3), y * 0.66); }
      }} />
    </div>
  );
}

const GAMES: [string, string, string, number][] = [["wolverine", "Marvel's Wolverine", "3:43", 6], ["gta", "Grand Theft Auto VI", "8:50", 6], ["tomb", "Tomb Raider", "4:44", 4], ["sinking", "The Sinking City 2", "3:47", 4], ["thanjai", "Son of Thanjai", "4:59", 4]];
export default function Page() {
  return (
    <Shell>
      <Open className="desk-open" title={<>Trailer in.<br />Film <span className="tone">out.</span></>} hint={deskHint} link={LINK}><Desk /></Open>
      <Intro facts={[["Two engines", "The first is open source"], ["2026", "Five games so far"], ["Hinglish", "The voice it speaks in"], ["A person", "Always has the last word"]]}>
        A game trailer goes in. A finished breakdown video comes out: researched, written, voiced and cut like a person who loves the game did it.
      </Intro>
      <Part title={<>First it watches, <span className="tone">properly.</span></>} text="Every shot is found, named and kept in a list, so the editor never has to guess what is in the film.">
        <Grid className="shots">{["s1", "w-town", "s4", "w-robot", "s6", "w-truck", "s5", "s11"].map((n, i) => <Pic key={n} n={`breakdown/${n}`} s={3} half r="16 / 9" d={i % 4} />)}</Grid>
      </Part>
      <Part title={<>Then it edits like it <span className="tone">cares.</span></>} text="Each rule began as a mistake I saw. Now a check stops the film if one is broken."><List items={[["Never cut mid scene.", "A shot is slowed to fit the line. It is not chopped."], ["Never spoil the monster.", "The big reveal waits for its moment."], ["Never repeat by accident.", "If a shot has to come back, it is marked so you know."], ["Never miss the beat.", "The picture lands on the word that names it."]]} /></Part>
      <Part side flip className="bd-pair" title={<>It passed every check. <span className="tone">It was wrong.</span></>} text="21 claims out of 21, proven. Then I watched it. The voice says “an island called Madripoor”, and the picture is a road in Canada. I threw it out. Drag to see the fix.">
        <Compare a="breakdown/said-old" b="breakdown/said-new" r="16 / 9" says={["Passed", "Right"]} start={70} />
      </Part>
      <Part title={<>So I built a checker that <span className="tone">trusts nobody.</span></>}>
        <List items={[["The old one asked the writer.", "It only looked at the claims the writer had listed. What nobody listed, nobody checked."], ["The new one listens.", "It goes through every spoken line itself: 74 facts in this film. Each one needs a matching picture, a card, or a written reason."], ["Then I tested it on the bad film.", "It found 17 faults where the old checks found none. The new film had zero, with the same voice recording."]]} />
      </Part>
      <Part side title={<>I threw out a <span className="tone">finished film.</span></>} text="It always stops for me twice: before the voice is recorded, and before the film is called done. At that second stop I watched all of my GTA VI film and said no. One line about the price ran almost ten seconds over a man waving his hands. I started again.">
        <Pic n="breakdown/gta-road" r="16 / 9" />
        <div className="bd-cut" data-rise><div><i style={{ "--l": "53.2%" } as CSSProperties} /><span><b>4:42</b> Out</span></div><div><i style={{ "--l": "100%" } as CSSProperties} /><span><b>8:50</b> Kept</span></div></div>
      </Part>
      <Part title={<>573 lessons it <span className="tone">cannot forget.</span></>} text="When something went wrong, I fixed the engine, not only the film. One tick is one lesson, tied to the code that enforces it."><Wall /></Part>
      <Part title={<>Five games, <span className="tone">one engine.</span></>} text="It is on its second version now. The engine knows nothing about any one game. All of that lives in a folder beside it.">
        <Grid className="films">{GAMES.map(([n, name, long, s], i) => <Pic key={n} n={`breakdown/g-${n}`} s={s} r="16 / 9" d={i % 3} note={<><b>{name}</b> {long}</>} />)}</Grid>
      </Part>
      <Part side flip title={<>Then I gave it <span className="tone">away.</span></>} text="First, four AI agents tried it as strangers. They found three things that would have stopped a new person. I fixed those, then made the first engine free for anyone. The second one learned from it.">
        <div className="bd-term" data-rise><p>git clone https://github.com/arpityadav-bst/gameplay-trailer-breakdown-generator</p><p>pip install -r requirements.txt</p><p>python setup.py</p><p className="bd-say">Make a breakdown for Elden Ring.</p></div>
      </Part>
      <End id="breakdown" role="Both engines, the editing rules and the open source release, 2026. Footage: trailers of the games named above." link={LINK} />
    </Shell>
  );
}
