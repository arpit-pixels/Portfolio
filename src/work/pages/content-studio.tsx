// Content Studio: a headline goes in, a post comes out, then the deck folds into a film.
// After that, what went wrong: a headline that was too good and a picture that said nothing.
import "../../styles/pages/content-studio.css";
import { Shell } from "../Shell";
import { mix, seg, smooth, Pin, Film, Open, End } from "../kit";
import { Drift, Img, Intro, Part, Pic, Row, List } from "../story";
import { PHONE } from "../../phone";
import { Press } from "../heroes/Press";

const LINK: [string, string] = ["Visit Appy Decodes", "https://www.youtube.com/@appydecodes"];
const FAN = [1, 2, 4].map((i) => `/shots/studio/qwen-37-max-${i}.webp`);
const FIXES: [string, string, string][] = [
  ["AI cracked what mathematicians couldn't for 80 years", "An AI just disproved an 80-year-old math conjecture", "The puzzle itself is still open."],
  ["Google's next chip won't run Gemini", "Google's new chip reportedly won't run Gemini", "Google had not confirmed it."],
  ["Your Android must open", "In the EU, your Android must open", "The rule covers Europe only."],
  ["China's free model", "China's free-to-download model", "Free to take is not the same as open."],
];

export default function Page() {
  return (
    <Shell>
      <Open className="press-open" title={<>Headline in.<br />Post <span className="tone">out.</span></>} hint="An agent that turns AI news into posts. Click the post to turn the slide." link={LINK}><Press /></Open>
      <Intro facts={[["My own studio", "Brand, tools and checks"], ["2026", "Art, voice and film made on my own computer"], ["22 carousels", "Finished, all in one look"], ["Black Box, at first", "These posts carry its early names"]]}>
        Give it one news story about AI. It gives back a finished carousel and a narrated film, in one style, with the facts checked. The style is mine. The late nights are not.
      </Intro>
      <Part className="people" title={<>One story, <span className="tone">told properly.</span></>} text="A cover that stops you. Then what is new. Then why it matters.">
        <Row w="calc((var(--cols) - 2 * var(--gap)) / 3)">{[1, 3, 4].map((i) => <Img key={i} n={`studio/openai-dreaming-v3-${i}`} alt={["ChatGPT just got its biggest memory upgrade yet", "", "It can recall far more of your past conversations", "Why an assistant that remembers you matters"][i - 1]} wide="(max-width: 760px) 76vw, 31vw" className="slide" />)}</Row>
      </Part>
      <Pin h={PHONE ? 220 : 280} className="fold" draw={(p, st) => {
        const k = smooth(seg(p, 0.1, 0.5)), z = smooth(seg(p, 0.55, 0.85));
        st.querySelectorAll<HTMLElement>("img").forEach((e, i) => { const n = i - 1; e.style.transform = `translate(-50%,-50%) translate3d(${mix(n * (PHONE ? 29 : 21), 0, k)}vw,0,0) rotate(${mix(n * 4, 0, k)}deg) rotateY(${k * 180}deg)`; e.style.opacity = k > 0.5 ? "0" : "1"; });
        const f = st.querySelector<HTMLElement>(".fold-film")!; f.style.opacity = k > 0.5 ? "1" : "0"; f.style.transform = `translate(-50%,-50%) rotateY(${(1 - k) * -180}deg) scale(${1 + z * 0.14})`;
        st.querySelector<HTMLElement>(".fold-say")!.style.opacity = String(seg(p, 0.6, 0.75));
      }}>
        {FAN.map((s) => <img key={s} src={s} alt="" />)}
        <div className="fold-film"><Film src="/c/content-studio/qwen.mp4" /></div>
        <p className="big fold-say">Same story.<br />Now it moves.</p>
      </Pin>
      <Part title={<>Twenty two stories. <span className="tone">One look.</span></>} text="I studied 18 covers that work and turned them into patterns. Bright art, one number, no clutter. The words are always set by the layout, never drawn by the AI, so they are spelled right." />
      <div className="cs-wall"><Drift n={["content-studio/wall-1", "content-studio/wall-2"]} w={PHONE ? "150vw" : "130vw"} /></div>
      <Part side title={<>And nothing leaves <span className="tone">unchecked.</span></>} text="A second agent, which did not make it, looks at every slide and every frame."><List items={[["Is it true?", "Each claim needs a source."], ["Is it clear?", "Someone should be able to name the point of each slide."], ["Would you stop?", "If not, the cover starts again."]]} /></Part>
      <Part title={<>The headline that was <span className="tone">too good.</span></>} text="I asked for stronger headlines. One round brought in four mistakes. The writer missed them all. The checker caught all four, so now every new headline goes back to its sources.">
        <div className="cs-fixes">
          <Pic n="content-studio/ai-math-proof-1" s={12} full r="4 / 5" alt="The corrected cover: An AI just disproved an 80-year-old math conjecture" />
          <ol>{FIXES.map(([bad, good, why]) => <li key={good} data-rise><s>{bad}</s><h3>{good}</h3><p>{why}</p></li>)}</ol>
        </div>
      </Part>
      <Part side flip title={<>The picture that <span className="tone">said nothing.</span></>} text="This slide was about jobs that never open up. It passed every automatic check, and it was a purple stripe. The crop had cut the door away. So there is a new test: cover the words and name what you see. If you cannot name two real things, the picture goes.">
        <div className="cs-pair">
          <figure data-rise><div className="cs-band" role="img" aria-label="A purple and white stripe" /><figcaption><b>Before</b> A stripe. Redrawn from the review.</figcaption></figure>
          <figure data-rise><div><Img n="content-studio/door" alt="A man waits behind two doors that are almost shut" wide="(max-width: 760px) 44vw, 26vw" /></div><figcaption><b>After</b> A man, and doors that barely open.</figcaption></figure>
        </div>
      </Part>
      <Part side title={<>Then I gave it <span className="tone">my games.</span></>} text="The same studio now cuts my long gameplay recordings into Shorts. There is no script to check here, so it had to learn what a good moment is.">
        <div className="cs-game">
          <Pic film="/c/content-studio/race.mp4" s={12} kind="phone" r="9 / 16" />
          <List items={[["Find the story.", "Last place in a big race is a story. A clean win may not be."], ["Show it to a stranger.", "An AI viewer that has never seen it says where it would swipe away."], ["Check the guess.", "When the real numbers come in, they go next to what it predicted."]]} />
        </div>
      </Part>
      <End id="content-studio" role="Brand system, image, voice, motion and the quality gate, built end to end, 2026." link={LINK} />
    </Shell>
  );
}
