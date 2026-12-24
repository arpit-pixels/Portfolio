// BlueStacks: old and new site on top of each other; the pointer is the seam.
import { useRef } from "react";
import "../../styles/pages/bluestacks.css";
import { Shell } from "../Shell";
import { seg, smooth, usePointer, Pin, End, Leave } from "../kit";
import { PHONE } from "../../phone";
import { Intro, Part, Pic, Grid, Glide, Compare, List } from "../story";
import { Clicks } from "./bluestacks-parts";

const S = "/c/bluestacks/", LINK: [string, string] = ["Visit bluestacks.com", "https://www.bluestacks.com"];
function Seam({ a, b, h = 420 }: { a: string; b: string; h?: number }) {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box), x = useRef(0.3);
  return (
    <Pin h={h} className="seam" draw={(p, st, t) => {
      const w = box.current!.clientWidth, h = box.current!.clientHeight, g = ptr.current.inside ? ptr.current.x / w : 0.3 + Math.sin(t / 1500) * 0.1;
      x.current += (g - x.current) * 0.1;
      const cut = x.current * w, over = st.querySelector<HTMLElement>(".seam-old")!, back = over.firstElementChild as HTMLElement;
      // the old site slides under a window that slides the other way: nothing is laid out or painted again
      over.style.transform = `translate3d(${cut - w}px,0,0)`; back.style.transform = `translate3d(${w - cut}px,0,0)`; st.querySelector<HTMLElement>(".seam-line")!.style.transform = `translate3d(${cut}px,0,0)`;
      const ims = [...st.querySelectorAll<HTMLImageElement>("img")]; ims.forEach((im) => { im.style.width = `${w}px`; });
      const tall = ims.map((im) => im.offsetHeight); ims.forEach((im, i) => { im.style.transform = `translate3d(0,${-smooth(seg(p, 0.06, 1)) * Math.max(0, tall[i] - h)}px,0)`; });
    }}>
      <div className="seam-top"><h1>From a machine<br />to a <span className="tone">game.</span></h1><Leave link={LINK} /></div>
      <div className="seam-win"><div className="fill" ref={box}>
        <img src={S + b} alt="The redesigned bluestacks.com" />
        <div className="seam-old"><div className="fill"><img src={S + a} alt="The old bluestacks.com" /></div></div>
        <div className="seam-line"><i>Before</i><i>After</i></div>
      </div></div>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Seam a={PHONE ? "home-before-s.webp" : "home-before.webp"} b={PHONE ? "home-after-s.webp" : "home-after.webp"} />
      <Intro facts={[["Product designer", "Homepage, game pages, feature pages"], ["2020 to 2021", "Shipped"], ["500M+ users", "And 1B+ downloads, platform wide"], ["About 18%", "More clicks on download"]]}>
        BlueStacks lets you play phone games on a computer. The site sold it like a machine: speed, memory, Android versions. But nobody wakes up wanting an emulator. They want the game.
      </Intro>
      <Part side title={<>From “6x faster” to <span className="tone">“play.”</span></>} text="The old headline compared it to a phone. The new one says what you get, and the first button gets you there. Games by category come next, because the next question is always: what else is there?">
        <Glide n="bluestacks/home-after" r="4 / 5" alt="The new homepage, top to bottom" note="The page as it is today. Mac and cloud play came later, from the team." />
      </Part>
      <Part title={<>My first draft made <span className="tone">the same mistake.</span></>} text="It led with what the software can do: many games at once, recorded moves, your own keys. Clever, and it fell flat. Four kinds of people arrive, and only one of them reads specs. So the features moved down and the game moved up.">
        <Compare a="bluestacks/draft" b="bluestacks/hero" says={["Draft, as a sketch", "Today"]} start={52} />
        <List items={[["Came for one game.", "They searched for it by name. The biggest group, and the most valuable."], ["Phone too weak.", "They want the big games their phone cannot run."], ["Streaming it.", "They want a bigger screen, and a way to record."], ["Knows every setting.", "The only group that scrolls down for the specs."]]} />
      </Part>
      <Part title={<>“Is this <span className="tone">safe?</span>”</>} text="People worry about a bad download at the exact moment they reach the button. So the names behind the company sit just below it, not on a separate security page. That was a judgment call. We did not test it.">
        <Grid><Pic n={PHONE ? "bluestacks/trust-m" : "bluestacks/trust"} r={PHONE ? "1000 / 538" : "2000 / 744"} full kind="site" alt="The download button, with Intel, AMD, Qualcomm and other backers named below it" /></Grid>
      </Part>
      <Part title={<>One page, thousands of <span className="tone">games.</span></>} text="Every game has its own page, and most people arrive there from Google. So one template had to suit any game, and keep every word that search needs.">
        <Grid><Pic n="bluestacks/app-top" full kind="site" r="1800 / 1130" note="The top of the template: the game, its rating, and one button." /><Glide n="bluestacks/app-before" s={6} r="4 / 5" note={<><b>Before</b> The game, lost under banners and boxes.</>} /><Glide n="bluestacks/app-after" s={6} r="4 / 5" note={<><b>After</b> One template that takes its look from the game.</>} /></Grid>
      </Part>
      <Part title={<>What changed, and what <span className="tone">did not.</span></>}>
        <List items={[["Heroes, not windows.", "The old page showed the app. The new one shows why you want it: the characters."], ["Search kept its words.", "Addresses, titles and the text Google reads all stayed. How they were shown changed."], ["Less copying.", "The first template sounded the same on every game. The second kept the frame and changed the words."], ["Any language.", "The site speaks many. One layout had to hold in all of them."]]} />
      </Part>
      <Part side flip title={<>Features, shown as <span className="tone">play.</span></>} text="Multi-Instance sounds technical. Two games side by side does not.">
        <Compare a="bluestacks/feature-before" b="bluestacks/feature-after" r="2282 / 1426" />
      </Part>
      <Part title={<>About 18% more <span className="tone">pressed download.</span></>} text="The share of visitors who clicked to download BlueStacks, before the redesign and after it. A plain comparison of the two, not a controlled test."><Clicks /></Part>
      <End id="bluestacks" role="Product designer: homepage, game page template and feature pages. Shipped 2020 to 2021." link={LINK} />
    </Shell>
  );
}
