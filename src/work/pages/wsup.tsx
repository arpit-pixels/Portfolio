// WSUP: the case study is a chat. Pick what to ask, then fly through the cast.
import { useEffect, useRef, useState } from "react";
import { Shell } from "../Shell";
import { clamp, mix, seg, smooth, rnd, Pin, Open, End } from "../kit";
import { Intro, Part, Pic, Grid, Proof, List, Quote } from "../story";
import { Go, Arrow } from "../../router";
import { People, Mess } from "./wsup-parts";
import { PHONE, rests } from "../../phone";

const S = "/shots/wsup/";
const ASK: [string, string[]][] = [
  ["Who designed you?", ["Arpit. The first designer in the room.", "Every screen you're about to fly through, one pair of hands."]],
  ["Are you popular?", ["1.79 million visits in one month.", "17 minutes a sitting. People didn't visit us, they stayed."]],
  ["What nearly broke?", ["He took reference images away once. Our creators were furious.", "He gave them a way back. After that, nothing about a character changed without a warning first."]],
];

function Chat() {
  const [log, setLog] = useState<[boolean, string][]>([[false, "You're finally here."], [false, "Ask me anything about the person who made this place."]]);
  const [left, setLeft] = useState([0, 1, 2]), [busy, setBusy] = useState(false), box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { box.current?.scrollTo({ top: 9999, behavior: "smooth" }); }, [log, busy]);
  const ask = (k: number) => {
    if (busy) return;
    setLog((l) => [...l, [true, ASK[k][0]]]); setLeft((l) => l.filter((x) => x !== k)); setBusy(true);
    ASK[k][1].forEach((m, i) => timers.current.push(window.setTimeout(() => { setLog((l) => [...l, [false, m]]); if (i === ASK[k][1].length - 1) setBusy(false); }, 900 + i * 1300)));
  };
  return (
    <div className="chat">
      <img className="chat-face" src={S + "duke.webp"} alt="" />
      <div className="chat-log" ref={box} aria-live="polite">
        {log.map(([me, m], i) => <p key={i} className={me ? "me" : ""}>{m}</p>)}
        {busy && <p className="typing"><i /><i /><i /></p>}
      </div>
      <div className="chat-ask">
        {left.map((k) => <button key={k} onClick={() => ask(k)} disabled={busy}>{ASK[k][0]}</button>)}
        {!left.length && !busy && <p>Scroll down. My friends are waiting.</p>}
      </div>
    </div>
  );
}

// the last chapter: wsup closed, and the lights went out one window at a time
function Goodbye() {
  return (
    <Pin h={380} className="lights" draw={(p, st) => {
      const n = smooth(seg(p, 0.12, 0.78)) * 28;
      st.querySelectorAll<HTMLElement>(".win").forEach((e, i) => { const k = (i * 11) % 29; e.style.opacity = String(i === 17 ? 1 - seg(p, 0.9, 0.98) * 0.6 : 0.05 + 0.95 * (1 - clamp(n - k))); });
      st.querySelector<HTMLElement>("p")!.style.opacity = String(seg(p, 0.74, 0.86));
    }}>
      <div className="wins">{[...Array(28)].map((_, i) => <img key={i} className="win" src={`${S}c${((i * 5) % 16) + 1}.webp`} alt="" />)}</div>
      <p className="big">In June, we turned the lights off.</p>
    </Pin>
  );
}

const COLS = PHONE ? 11 : 12, ROWS = 132 / COLS; // 132 pieces, one per component in the system
const WHOLE = PHONE ? "/m/shots/wsup/explore.webp" : S + "explore-desktop.webp"; // a phone gets three characters, close up
export default function Page() {
  return (
    <Shell solid>
      <Open className="chat-open" title={<>Talk to <span className="tone">it.</span></>} hint={PHONE ? "WSUP.ai, an app for AI characters." : "WSUP.ai, an app for talking to AI characters. This one answers back."} link={["See the design system", "https://github.com/arpityadav-bst/wsup-screen-library"]} more={["Read the research", "/wsup-competitive-analysis.pdf"]}>
        <div ref={rests} className="cast fill" aria-hidden="true">{[0, 1, 2, 3].map((r) => <div key={r} className="cast-row">{[...Array(16)].map((_, i) => <img key={i} src={`${S}c${((i * 3 + r * 5) % 16) + 1}.webp`} alt="" />)}</div>)}</div>
        <Chat />
      </Open>
      <Intro facts={[["Founding designer", "Then lead, for the whole product"], ["2024 to 2026", "November to June"], ["Web, iOS, Android", "One system under all three"], ["1.79M", "Visits a month, Semrush, March 2026"]]}>
        WSUP was a place to talk to AI characters. I joined when it was an idea, designed it from the first screen to the last, and stayed until the lights went out.
      </Intro>
      <Part title={<>It launched with <span className="tone">four screens.</span></>} text="A hello, a wall of faces, a character, a chat. Everything else had to earn its place.">
        <Grid>
          <Pic n="wsup/explore" pat="62% 0" kind="site" note={<><b>Explore</b> Faces first. You pick who, then what to say.</>} />
          <Pic n="wsup/talk" pat="100% 0" s={8} kind="site" r="16 / 10" note={<><b>Chat</b> The character stays in the room with you.</>} at="100% 50%" />
          <Pic n="wsup/p-chat" s={4} kind="phone" r="10 / 15.2" at="50% 0" d={1} note={<><b>On a phone</b> The character is the background.</>} />
        </Grid>
      </Part>
      <Part title={<>No sign-up wall. <span className="tone">Just hello.</span></>} text="Two questions, both already answered for you. Tap once, pick a face, and somebody is talking to you in under 30 seconds. We asked for an account later, once you had a reason to keep it.">
        <Grid>
          <Pic n="wsup/p-ask" s={4} kind="phone" r="10 / 15.2" note={<><b>Two questions</b> Every extra field loses people.</>} />
          <Pic n="wsup/p-pick" s={4} kind="phone" r="10 / 15.2" d={1} note={<><b>Pick a face</b> Ranked by the crowd, not by us.</>} />
          <Pic n="wsup/p-hello" s={4} kind="phone" r="10 / 15.2" d={2} note={<><b>They answer</b> No tour, no tips. Just a reply.</>} />
        </Grid>
      </Part>
      <Part side title={<>Twenty minutes in Discord, <span className="tone">every day.</span></>} text="For 18 months I read what people complained about. One person is an opinion. Three in a week is a pattern, and a pattern went on the board.">
        <List items={[["Creators got a stage.", "Profiles, a leaderboard, and gifts from people who like their characters."], ["Regulars got a reason to return.", "50 free credits a day, and a streak that grows."], ["Chats got pictures.", "Characters can answer with more than words."]]} />
      </Part>
      <Proof items={[["1,812", "Discord messages studied, a whole year"], ["620+", "screenshots of nine rivals"], ["5", "kinds of people, instead of one average user"]]} />
      <Part title={<>Five people I <span className="tone">designed for.</span></>} className="people" text="A year of messages, sorted by how people behave. The names are invented. The habits are not."><People /></Part>
      <Part title={<>They came to chat. They stayed to <span className="tone">show off.</span></>} text="About three months in, people were posting their characters to get a reaction. It was not a chatbot any more. It was a stage, so I designed one.">
        <Grid><Pic n="wsup/creator" pat="0 50%" kind="site" r="1436 / 560" note={<><b>Creator mode</b> Finish a few small tasks, and your profile turns into a studio.</>} /></Grid>
      </Part>
      <Part title={<>So four screens became a <span className="tone">world.</span></>}>
        <Grid>
          <Pic n="wsup/profile" pat="38% 0" s={8} kind="site" r="16 / 10" at="50% 0" note={<><b>Creator profile</b> Your characters, and what needs attention.</>} />
          <Pic n="wsup/p-leaderboard" s={4} kind="phone" r="10 / 15.2" at="50% 0" d={1} note={<><b>Leaderboard</b> Ranked by messages, not by followers.</>} />
          <Pic n="wsup/p-credits" s={4} kind="phone" r="10 / 15.2" at="50% 0" note={<><b>Credits</b> The streak pays more each day.</>} />
          <Pic n="wsup/gifts" pat="58% 0" s={8} kind="site" r="16 / 10" d={1} note={<><b>Gifts</b> Send a banana. The character reacts to it.</>} />
          <Pic n="wsup/stories" pat="60% 0" s={6} kind="site" r="16 / 9" at="0 0" note={<><b>Stories</b> Characters post too.</>} />
          <Pic n="wsup/imagegen" pat="62% 0" s={6} kind="site" r="16 / 9" at="0 0" d={1} note={<><b>Image maker</b> A tool, and a way in for new people.</>} />
        </Grid>
      </Part>
      <Part title={<>It had to pay for itself, <span className="tone">fairly.</span></>} text="Every AI reply costs real money. So guests saw ads, and signing up made them disappear. After that, credits worked like fuel: chat a little and the free ones cover it, ask for more and you pay for more.">
        <Grid>
          <Pic n="wsup/p-claim" s={4} kind="phone" r="10 / 15.2" note={<><b>Free every day</b> Come back tomorrow, get more.</>} />
          <Pic n="wsup/p-models" s={4} kind="phone" r="10 / 15.2" at="50% 100%" d={1} note={<><b>The price comes first</b> You see the cost before you choose.</>} />
          <Pic n="wsup/p-short" s={4} kind="phone" r="10 / 15.2" at="50% 100%" d={2} note={<><b>Running out, said plainly</b> How many you need, and nothing else.</>} />
        </Grid>
      </Part>
      <Part side flip title={<>The call I got <span className="tone">wrong.</span></>} text="We removed reference images from the character maker because few people used them. Those few were our best creators. Now I ask who uses it, before how many.">
        <Pic n="wsup/maker" full kind="site" r="704 / 372" />
      </Part>
      <Part title={<>Three ideas I <span className="tone">let go.</span></>}>
        <List items={[["A tidy menu.", "Twenty categories, folded into one dropdown. People opened the top three and never saw the rest. Sideways tabs brought them back within a week."], ["Glass popups.", "Lovely in Figma. On top of real characters, nobody could read them. Solid ones shipped, and I now test on three backgrounds."], ["A game pass.", "Streaks, tiers, gems. My PM said it looked like a mobile game, not a companion. I argued, then agreed."]]} />
      </Part>
      <Part title={<>Then it stopped looking like <span className="tone">one product.</span></>} text="A year in, features shipped in weeks and each brought its own look. I asked twice to stop and clean up, and twice we chose speed. So I stopped asking and started showing: three blues, four kinds of corner, two kinds of popup, all from one sprint. The team asked for the cleanup themselves.">
        <Mess />
      </Part>
      <Pin h={340} className="shatter" draw={(p, st) => {
        const q = smooth(seg(p, 0.08, 0.72));
        st.querySelectorAll<HTMLElement>(".bit").forEach((b, i) => {
          const k = smooth(seg(q, rnd(i) * 0.4, 0.6 + rnd(i) * 0.4));
          b.style.transform = k > 0.999 ? "none" : `translate(${mix((rnd(i + 9) - 0.5) * 130, 0, k)}vw,${mix((rnd(i + 5) - 0.5) * 130, 0, k)}vh) rotate(${mix((rnd(i + 2) - 0.5) * 220, 0, k)}deg) scale(${mix(0.5, 1, k)})`;
        });
        st.querySelector<HTMLElement>(".shatter-a")!.style.opacity = String(1 - seg(p, 0.3, 0.45));
      }}>
        <div className="bits">{[...Array(COLS * ROWS)].map((_, i) => <i key={i} className="bit" style={{ backgroundImage: `url(${WHOLE})`, backgroundPosition: `${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%` }} />)}</div>
        <p className="big shatter-a">132 components.</p>
      </Pin>
      <Part title={<>One system held it <span className="tone">together.</span></>} text="Tokens, components and patterns, written down in a live style guide so designers, engineers and AI agents all build the same thing.">
        <Grid><Pic n="wsup/tokens" pat="35% 0" s={6} kind="site" r="16 / 10" at="0 0" note={<b>Colours</b>} /><Pic n="wsup/components" pat="35% 0" s={6} kind="site" r="16 / 10" at="0 0" d={1} note={<b>Components</b>} /></Grid>
      </Part>
      <Part side title={<>Then I taught it to an <span className="tone">agent.</span></>} text={<>With every rule written down, an AI could learn them. My Designer Agent studied this system and drew real WSUP screens from it. Four hours a screen became 20 minutes.<Go to="/work/designer-agent" className="btn btn-ghost go-on">Meet the Designer Agent <Arrow /></Go></>}>
        <Pic n="wsup/agent" pat="50% 0" kind="site" r="16 / 10" note={<><b>Drawn by the agent</b> Swipe to pick your first chat.</>} />
      </Part>
      <Quote who="Ashish Pathak, Product Manager, WSUP.ai">Architects agentic workflows that <span className="tone">actually ship.</span></Quote>
      <Proof items={[["1.79M", "visits a month"], ["17 min", "in an average visit"], ["71%", "typed the address or came straight in"]]} />
      <Quote who="Arastu Kumar, Associate Product Manager, WSUP.ai">Bridges design and engineering <span className="tone">like no one else.</span></Quote>
      <Part title={<>Closing it <span className="tone">kindly.</span></>} text="When the end was decided, the goodbye became a design job too. Three warnings became one, in plain words.">
        <List items={[["Stop taking money.", "Paid plans went first, so nobody paid for something that was leaving."], ["Give people time.", "Weeks to keep talking, then weeks to come back and read."], ["Leave a door.", "At the very end, a page that points to other places to go."]]} />
      </Part>
      <Goodbye />
      <End id="wsup" role="Founding and lead product designer, web, iOS and Android, November 2024 to June 2026." link={["See the design system", "https://github.com/arpityadav-bst/wsup-screen-library"]} more={["Read the research", "/wsup-competitive-analysis.pdf"]} />
    </Shell>
  );
}
