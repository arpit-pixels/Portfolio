// BlueAI desktop app: one window, drawn four times. The hero builds the pile up from the first look to Blue Node.
import { useEffect, useRef, useState } from "react";
import "../../styles/pages/blueai-app.css";
import { Shell } from "../Shell";
import { calm, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Img, List, Proof, Compare } from "../story";
import { Tries } from "../tries";
import { PHONE } from "../../phone";

const P = "blueai-app/";
const LOOKS: [string, string][] = [["v2-home", "June"], ["term", "Terminal"], ["v3-home", "Quiet"], ["node-run", "Blue Node"]];
const REST = [2600, 2800, 2600, 6000];   // how long each look stays in front

function Looks() {
  const [cur, setCur] = useState(3), box = useRef<HTMLDivElement>(null), hands = useRef(false), [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 }); io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  // it goes back to June and builds up again, only while in sight, until somebody picks one
  useEffect(() => {
    if (!seen || hands.current || calm()) return;
    const id = window.setTimeout(() => { if (!hands.current) setCur((c) => (c + 1) % 4); }, REST[cur]);
    return () => clearTimeout(id);
  }, [cur, seen]);
  const pick = (k: number) => { hands.current = true; setCur(k); };
  return (
    <div className="looks" ref={box}>
      <div className="looks-pile">
        {LOOKS.map(([n, name], k) => (
          <button key={n} tabIndex={-1} aria-hidden="true" className={`look look--${k}${k === cur ? " is-front" : k > cur ? " is-later" : ""}`} onClick={() => pick(k === cur ? (cur + 1) % 4 : k)}>
            <Img n={P + n} alt={name} wide={k % 2 ? "(max-width: 760px) 150vw, 62vw" : "(max-width: 760px) 50vw, 24vw"} /><i />
          </button>
        ))}
      </div>
      <div className="lab-pick looks-pick" role="group" aria-label="The four looks">{LOOKS.map(([n, name], k) => <button key={n} className={k === cur ? "is-on" : ""} aria-pressed={k === cur} onClick={() => pick(k)}>{name}</button>)}</div>
    </div>
  );
}

const day = (at: string) => (PHONE ? at : undefined);   // a phone sees the part that matters, close up
export default function Page() {
  return (
    <Shell>
      <Open className="looks-open" title={<>Redrawn until it <span className="tone">felt right.</span></>} hint="BlueAI, an assistant that lives on your computer. Click a window to see an older look."><Looks /></Open>
      <Intro facts={[["Designer who codes", "Every screen, built and not just drawn"], ["June to November", "2026, four looks"], ["Windows and Mac", "One desktop app"], ["Light, one green", "Where it ended up"]]}>
        BlueAI does jobs for you inside BlueStacks, on your own computer. I drew its window four times in six months. Each look fixed what the last one got wrong.
      </Intro>
      <Part side title={<>First, I <span className="tone">copied it.</span></>} text="June. The app was already live, so I rebuilt it screen by screen to have something real to change. It was friendly. But every card had its own colour, so nothing stood out.">
        <Grid>
          <Pic n="blueai-app/v2-home" s={6} half full kind="site" r="390 / 804" note={<><b>Home</b> Four doors, four colours.</>} />
          <Pic n="blueai-app/v2-tasks" s={6} half full kind="site" r="390 / 804" d={1} note={<><b>Behind a door</b> Things you can ask for.</>} />
        </Grid>
      </Part>
      <Part title={<>Then I made it <span className="tone">a terminal.</span></>} text="Two weeks later I started again. Dark, quick, and hardly any typing: Blue asks, you pick an answer, and the plan is ready. Drag to turn the lights on.">
        <Compare a="blueai-app/term" b="blueai-app/term-light" r="1100 / 685" says={["Dark", "Light"]} start={56} />
        <Grid className="boot">
          {[1, 2, 3, 4].map((k) => <Pic key={k} n={`blueai-app/boot${k}`} s={3} half full kind="site" r="1 / 1" at="50% 34%" d={k - 1} />)}
        </Grid>
        <List items={[["It had a pulse.", "Every time it opened, a few hundred dots flew in and became the logo."], ["It had rules.", "Twenty text sizes became twelve. A script now complains when anybody adds a new one."], ["It had the wrong accent.", "It still looked like a tool for developers. This app is for everybody else."]]} />
      </Part>
      <Part side flip title={<>The same screen, <span className="tone">said quietly.</span></>} text="October. I went back to the everyday version and gave it the onBlue look: lines instead of shadows, black for the main button, one blue. Every task is still there. Drag to compare.">
        <div className="quiet"><Compare a="blueai-app/v2-home" b="blueai-app/v3-home" r="390 / 804" /></div>
      </Part>
      <Part title={<>Then it got <span className="tone">a real job.</span></>} text="November. Blue Node is the app that members install. Once a day it runs their jobs on their own BlueStacks, while they watch. Our engineer built the first one on my terminal design.">
        <Grid><Pic n="blueai-app/node-first" full kind="site" r="16 / 10" note={<><b>The first Blue Node</b> The phone filled a third of the window all day, even when nothing was running.</>} /></Grid>
      </Part>
      <Part title={<>So I drew it <span className="tone">once more.</span></>} text="Same job, same second. The new one shows you less, and you know more. Drag to compare.">
        <Compare a="blueai-app/node-old" b="blueai-app/node-run" start={46} />
        <List items={[["The phone earns its place.", "It appears while a job runs, or when Blue needs you. The rest of the day, your work gets the room."], ["A dot and a word.", "Every page now says how things are going in the same way. It used to say ready twice."], ["No machine talk.", "Button codes, timings and addresses went back to the lab. You read what Blue is doing, in plain words."], ["No save button.", "Change a setting and it is kept. One less thing to forget."]]} />
      </Part>
      <Part title={<>One day, <span className="tone">start to finish.</span></>} text="A window you can leave alone, and trust when you come back.">
        <Tries r={PHONE ? "9 / 8" : undefined} items={[
          { n: P + "node-plan", name: "The plan", why: "Three jobs, each with a reason. No phone yet.", at: day("84% 0") },
          { n: P + "node-run", name: "The work", why: "The phone slides in, and every step says what it is doing and why.", at: day("65.5% 0") },
          { n: P + "node-ask", name: "Your turn", why: "Blue never signs in for you. It stops, turns amber, and waits.", at: day("64% 0") },
          { n: P + "node-done", name: "Done", why: "One green tick, and the day is checked off.", won: true, at: day("84% 0") },
        ]} />
        <Grid className="node-more">
          <Pic n="blueai-app/node-in" s={6} pat="50% 40%" kind="site" r="16 / 10" note={<><b>Sign in</b> The first promise on the screen: we never ask for your other passwords.</>} />
          <Pic n="blueai-app/node-channel" s={6} full kind="site" r="16 / 10" d={1} note={<><b>A channel</b> Three numbers first, then the lines behind them.</>} />
        </Grid>
      </Part>
      <Part title={<>Then everybody tried to <span className="tone">break it.</span></>} text="AI reviewers who had never seen the app went through it, and I fixed what stopped them. Then new ones came. Last, the engineer who owns the app checked 42 screens and sent six small notes. I answered all six. The redesign is working code in the app's own project, not a drawing." />
      <Proof items={[["49", "screens recorded before I changed the first one"], ["6", "rounds of review, three fresh reviewers each time"], ["0", "errors when a script pressed its way through every page"]]} />
      <End id="blueai-app" role="Design and front-end code for the BlueAI desktop app, June to November 2026." />
    </Shell>
  );
}
