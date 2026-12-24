// "Music?" For whoever came in without it: a few seconds in, one cat of the world they are in looks out and offers
// to start it. Once per world, and never to someone who has heard the music and switched it off. In the hero it comes
// up from behind him (hero/Cats.tsx); on any other page, or further down, it looks out of the corner here.
import { useEffect, useState } from "react";
import { toggleMusic, useSound } from "./music";
import { useTheme, type ThemeId } from "./theme";
import { PHONE } from "../phone";
import "../hero/cats.css";

/** who asks, and in which words; a phone has room for the short ones */
export const ASKER: Record<ThemeId, [cat: number, words: string]> = { volt: [0, "Music?"], temple: [3, "Play a tune?"], rain: [0, "Too quiet. Music?"], xmas: [0, "Merry music?"] };
export const askWords = (id: ThemeId) => (PHONE ? "Music?" : ASKER[id][1]);
export const ASK_STAY = 9000;

const asked = new Set<ThemeId>();
let played = false;
/** true while it is this one's turn to ask. here: is this the place to do it right now? */
export function useAsk(here: () => boolean) {
  const { want, on } = useSound(), { id } = useTheme(), [asks, setAsks] = useState(false);
  useEffect(() => {
    setAsks(false);
    if (on) played = true;
    if (want || on || played || asked.has(id)) return;
    let t = 0;
    const look = () => {
      if (asked.has(id)) return;
      if (document.hidden || document.querySelector("dialog[open]") || !here()) { t = window.setTimeout(look, 700); return; }
      asked.add(id); setAsks(true); t = window.setTimeout(() => setAsks(false), ASK_STAY);
    };
    t = window.setTimeout(look, 3500);
    return () => clearTimeout(t);
  }, [want, on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  return asks;
}

// nothing to press where it is about to sit: it waits until the page has moved on
const free = () => [0.04, 0.11, 0.18].every((down) => [40, 110, 180].every((left) => !document.elementsFromPoint(innerWidth - left, innerHeight * (1 - down)).some((e) => e.closest("a, button, input"))));
// not over the hero, and not over the game and the links at the very end
const corner = () => (!document.querySelector(".hero") || scrollY > innerHeight * 0.9) && document.documentElement.scrollHeight - scrollY - innerHeight > innerHeight && free();
export function Ask() {
  const { id } = useTheme(), asks = useAsk(corner), [cat] = ASKER[id];
  return asks && <div className="ask" key={id} aria-hidden="true" onClick={toggleMusic} style={{ animationDuration: `${ASK_STAY}ms` }}><img src={`/cats/${id}-${cat}.webp`} alt="" width={512} height={512} draggable={false} /><span>{askWords(id)}</span></div>;
}
