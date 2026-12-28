// BlueStacks: the old and the new front page under one handle. Nothing moves until you drag it.
import "../../styles/pages/bluestacks.css";
import { Shell } from "../Shell";
import { End, Leave } from "../kit";
import { PHONE } from "../../phone";
import { Intro, Part, Pic, Grid, Glide, Compare, List } from "../story";
import { Clicks } from "./bluestacks-parts";

const LINK: [string, string] = ["Visit bluestacks.com", "https://www.bluestacks.com"];
const Seam = () => (
  <section className="seam">
    <div className="seam-top"><h1>From a machine<br />to a <span className="tone">game.</span></h1><Leave link={LINK} /></div>
    <div className="seam-win"><Compare a="bluestacks/home-before" b="bluestacks/home-after" /></div>
  </section>
);

export default function Page() {
  return (
    <Shell>
      <Seam />
      <Intro facts={[["Product designer", "Homepage, game pages, feature pages"], ["2020 to 2021", "Shipped"], ["500M+ users", "And 1B+ downloads, platform wide"], ["About 18%", "More clicks on download"]]}>
        BlueStacks lets you play phone games on a computer. The site sold it like a machine: speed, memory, Android versions. But nobody wakes up wanting an emulator. They want the game.
      </Intro>
      <Part side title={<>From <span className="nb">“6x faster”</span> to <span className="tone">“play.”</span></>} text="The old headline compared it to a phone. The new one says what you get, and the first button gets you there. Games by category come next, because the next question is always: what else is there?">
        <Glide n="bluestacks/home-after" r="4 / 5" alt="The new homepage, top to bottom" note="The page as it is today. Mac and cloud play came later, from the team." />
      </Part>
      <Part title={<>Four kinds of people. <span className="tone">One front page.</span></>} text="Only one of them reads specs. So the game leads, and the features sit further down for the people who look for them.">
        <Compare a="bluestacks/draft" b="bluestacks/hero" says={["Specs first, a sketch", "Game first"]} start={52} />
        <List items={[["Came for one game.", "They searched for it by name. The biggest group, and the most valuable."], ["Phone too weak.", "They want the big games their phone cannot run."], ["Streaming it.", "They want a bigger screen, and a way to record."], ["Knows every setting.", "The only group that scrolls down for the specs."]]} />
      </Part>
      <Part title={<>“Is this <span className="tone">safe?</span>”</>} text="People worry about a bad download at the exact moment they reach the button. So the names behind the company sit just below it, not on a separate security page.">
        <Grid><Pic n={PHONE ? "bluestacks/trust-m" : "bluestacks/trust"} r={PHONE ? "1000 / 538" : "2000 / 744"} full kind="site" alt="The download button, with Intel, AMD, Qualcomm and other backers named below it" /></Grid>
      </Part>
      <Part title={<>One page, thousands of <span className="tone">games.</span></>} text="Every game has its own page, and most people arrive there from Google. So one template had to suit any game, and keep every word that search needs.">
        <Grid><Pic n="bluestacks/app-top" full kind="site" r="1800 / 1130" note="The top of the template: the game, its rating, and one button." /><Glide n="bluestacks/app-before" s={6} r="4 / 5" note={<><b>Before</b> The game, lost under banners and boxes.</>} /><Glide n="bluestacks/app-after" s={6} r="4 / 5" note={<><b>After</b> One template that takes its look from the game.</>} /></Grid>
      </Part>
      <Part title={<>What changed, and what <span className="tone">did not.</span></>}>
        <List items={[["Heroes, not windows.", "The old page showed the app. The new one shows why you want it: the characters."], ["Search kept its words.", "Addresses, titles and the text Google reads all stayed. How they were shown changed."], ["Its own words.", "Every game keeps the same frame and speaks for itself."], ["Any language.", "The site speaks many. One layout had to hold in all of them."]]} />
      </Part>
      <Part side flip title={<>Features, shown as <span className="tone">play.</span></>} text="Multi-Instance sounds technical. Two games side by side does not.">
        <Compare a="bluestacks/feature-before" b="bluestacks/feature-after" r="2282 / 1426" />
      </Part>
      <Part title={<>About 18% more <span className="tone">pressed download.</span></>} text="The share of visitors who clicked to download BlueStacks, before the redesign and after it."><Clicks /></Part>
      <End id="bluestacks" role="Product designer: homepage, game page template and feature pages. Shipped 2020 to 2021." link={LINK} />
    </Shell>
  );
}
