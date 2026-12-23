// A bento of films: two portraits, a stack of landscapes, two portraits.
// They all play, muted, while the section is on screen.
import { useEffect, useRef, useState } from "react";
import { lite } from "../phone";
import { Look, type Seen } from "./Look";
import { Swipe } from "./Swipe";

type FilmT = { id: string; name: string; what: string; cell: string };
const FILMS: FilmT[] = [
  { id: "ramayan", name: "Ramayan Shorts", what: "Code-drawn, for Nani Ne Kaha", cell: "p1" },
  { id: "diorama", name: "The Emu War", what: "Made with my diorama video skill", cell: "p2" },
  { id: "breakdown", name: "Wolverine breakdown", what: "A game trailer in, a Hinglish breakdown out", cell: "wide" },
  { id: "hoichoi", name: "Hoichoi, the film", what: "Narrated conversion study", cell: "s1" },
  { id: "eli10", name: "ELI10 Studio", what: "Hard lectures, made simple", cell: "s2" },
  { id: "blueai", name: "Blue AI Shorts", what: "Story-led brand videos", cell: "p3" },
  { id: "blockmasti", name: "Block Masti", what: "Blocky 3D school stories", cell: "p4" },
];

export function Videos() {
  const grid = useRef<HTMLDivElement>(null), [big, setBig] = useState<Seen | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((list) => {
      for (const en of list) {
        const v = en.target as HTMLVideoElement;
        if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
      }
    }, { threshold: 0.2 });
    grid.current?.querySelectorAll("video").forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  return (
    <section className="sec films" id="videos">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title" data-rise>Videos, made by the <span className="tone">systems.</span></h2>
          <p className="sec-note" data-rise>Seven looks, each from a pipeline I built: story, voice, motion and checks.</p>
        </div>
      </div>
      <div className="film-bento" ref={grid}>
        {FILMS.map((f, i) => (
          <figure key={f.id} className={`film film--${f.cell}`} style={{ ["--d" as string]: i % 4 }} data-rise>
            <video src={lite(`/videos/${f.id}.mp4`)} poster={lite(`/videos/${f.id}.jpg`)} muted loop playsInline preload="none" />
            <figcaption><strong>{f.name}</strong><span>{f.what}</span></figcaption>
            <button type="button" className="hit" aria-label={`Watch ${f.name} bigger`} onClick={() => setBig({ name: f.name, note: f.what, ratio: f.cell[0] === "p" ? 9 / 16 : 16 / 9, video: `/videos/${f.id}.mp4`, poster: `/videos/${f.id}.jpg` })} />
          </figure>
        ))}
      </div>
      <Swipe row={grid} />
      <Look of={big} done={() => setBig(null)} />
    </section>
  );
}
