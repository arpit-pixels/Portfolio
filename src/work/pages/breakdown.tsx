// Trailer Breakdown Generator: a real film on its editing desk.
import { Shell } from "../Shell";
import { Open, End } from "../kit";
import { Intro, Part, Pic, Grid, List } from "../story";
import { Desk, deskHint } from "../heroes/Desk";

const LINK: [string, string] = ["See it on GitHub", "https://github.com/arpityadav-bst/gameplay-trailer-breakdown-generator"];
export default function Page() {
  return (
    <Shell>
      <Open className="desk-open" title={<>Trailer in.<br />Film <span className="tone">out.</span></>} hint={deskHint} link={LINK}><Desk /></Open>
      <Intro facts={[["My own engine", "Open source"], ["2026", "Works for any game"], ["Hinglish", "The voice it speaks in"], ["3 stops", "Where a person decides"]]}>
        A game trailer goes in. A finished breakdown video comes out: researched, written, voiced and cut like a person who loves the game did it.
      </Intro>
      <Part title={<>First it watches, <span className="tone">properly.</span></>} text="Every shot is found, named and kept in a list, so the editor never has to guess what is in the film.">
        <Grid className="shots">{[1, 3, 4, 5, 6, 8, 10, 11].map((i) => <Pic key={i} n={`breakdown/s${i}`} s={3} half r="16 / 9" d={i % 4} />)}</Grid>
      </Part>
      <Part title={<>Then it edits like it <span className="tone">cares.</span></>} text="Each rule began as a mistake I saw. Now a check stops the film if one is broken."><List items={[["Never cut mid scene.", "A shot is slowed to fit the line. It is not chopped."], ["Never spoil the monster.", "The big reveal waits for its moment."], ["Never repeat a shot.", "If you saw it once, you will not see it again."], ["Never miss the beat.", "The picture lands on the word that names it."]]} /></Part>
      <Part side flip title={<>A person still <span className="tone">decides.</span></>} text="It stops three times: after the research, before the voice is recorded, and before the film is called done."><Pic n="breakdown/s6" r="16 / 10" /></Part>
      <End id="breakdown" role="Engine, editing rules, Hinglish voice and the open source release, 2026. Footage: Marvel's Wolverine trailer." link={LINK} />
    </Shell>
  );
}
