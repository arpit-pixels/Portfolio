// A bento of films in two bands, tall ones and wide ones, with what they earned in the corner.
// They all play, muted, while the section is on screen. The clips are cut by tools/films.py.
import { useEffect, useRef, useState } from "react";
import { lite } from "../phone";
import { Look, type Seen } from "./Look";
import { Swipe } from "./Swipe";

type FilmT = { id: string; name: string; what: string; cell: string };
const FILMS: FilmT[] = [
  { id: "dark", name: "Small and the Dark", what: "A spooky 3D series, built in Blender", cell: "p1" },
  { id: "mausaji", name: "Arre Mausaji!", what: "Hinglish comedy, one family crisis at a time", cell: "p2" },
  { id: "gary", name: "Please Hold For Gary", what: "One man against every AI helpline", cell: "wide" },
  { id: "great", name: "Great at First", what: "What if you got a copy of yourself?", cell: "s1" },
  { id: "squeezed", name: "Squeezed Money", what: "The AI bubble, told with a lemonade stand", cell: "s2" },
  { id: "pigeon", name: "Only the Pigeon Knew", what: "True stories nobody would believe", cell: "p3" },
  { id: "blueai", name: "Blue AI Shorts", what: "Story-led brand videos", cell: "p4" },
  { id: "future", name: "The Future Is Due", what: "Old predictions, checked when their time is up", cell: "w2" },
  { id: "breakdown", name: "Wolverine breakdown", what: "A game trailer in, a Hinglish breakdown out", cell: "s3" },
  { id: "hoichoi", name: "Hoichoi, the film", what: "Narrated conversion study", cell: "s4" },
  { id: "ramayan", name: "Ramayan Shorts", what: "Code-drawn, for Nani Ne Kaha", cell: "p5" },
  { id: "diorama", name: "The Emu War", what: "Made with my diorama video skill", cell: "p6" },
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
          <p className="sec-note" data-rise>Twelve looks, each from a pipeline I built: story, voice, motion and checks.</p>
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
        {/* 50 films published 28 to 31 Dec 2026, read 31 Dec: 38 brand films 72,264 views, 12 on his own channels 8,222 */}
        <div className="film-sum" data-rise>
          <strong>80K+</strong>
          <p><b>views in four days.</b> 50 new films, for a brand and for my own channels, December 2026.</p>
        </div>
      </div>
      <Swipe row={grid} />
      <Look of={big} done={() => setBig(null)} />
    </section>
  );
}
