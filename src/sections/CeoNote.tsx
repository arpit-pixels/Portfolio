// Second section: the CEO's note, played out on scroll (after the 6labs line).
// The track is tall and its stage sticks, so you scroll through the sentence
// while each word fills from faint to full. Going back up it empties faster.
import { useEffect, useRef, useState } from "react";

const LINE =
  "The onBlue website is the best design I have seen in the past 15 years of BlueStacks. It's exceptional work. Thank you for your dedication.";
const ACCENT_FROM = "best", ACCENT_TO = "BlueStacks.";
const COMPLETE_AT = 0.8;
const BACK = 3;

const WORDS = LINE.split(" ");
const a0 = WORDS.indexOf(ACCENT_FROM), a1 = WORDS.indexOf(ACCENT_TO);

export function CeoNote() {
  const track = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let queued = false, shown = -1, lastT = 0;
    const paint = () => {
      queued = false;
      const el = track.current;
      if (!el) return;
      if (still) { setLit(WORDS.length); bar.current!.style.transform = "none"; return; }
      const room = el.offsetHeight - window.innerHeight;
      const prog = room <= 0 ? 1 : Math.min(1, Math.max(0, -el.getBoundingClientRect().top / room));
      const t = Math.min(1, prog / COMPLETE_AT) * WORDS.length;
      if (shown < 0) shown = t;
      else shown = Math.max(0, Math.min(t, shown + (t - lastT) * BACK));
      lastT = t;
      setLit(Math.floor(shown));
      bar.current!.style.transform = `scaleX(${Math.min(1, prog / COMPLETE_AT)})`;
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  // while it is being read the sentence stands in the middle; once read it moves up to let the proof in
  useEffect(() => {
    const el = body.current, line = el?.querySelector<HTMLElement>(".note-line");
    if (!el || !line) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--rest", `${(el.offsetHeight - line.offsetHeight) / 2}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const done = lit >= WORDS.length;
  return (
    <section data-glimpse ref={track} className="note" id="note" aria-label={`${LINE} Rosen Sharma, CEO, BlueStacks`}>
      <div className="note-stage">
        <div ref={body} className={"note-body wrap" + (done ? " is-read" : "")} aria-hidden="true">
          <p className="note-line">
            <span className="note-mark">“</span>
            {WORDS.map((w, k) => (
              <span key={k} className={"note-w" + (k < lit ? " is-on" : "") + (k >= a0 && k <= a1 ? " is-accent" : "")}>{w} </span>
            ))}
          </p>
          <div className={"note-sign" + (done ? " is-in" : "")}>
            <span className="note-avatar">R</span>
            <span>
              <strong>Rosen Sharma</strong>
              <em>CEO, BlueStacks</em>
            </span>
          </div>
          <div className={"note-proof" + (done ? " is-in" : "")}>
            <figure className="note-award"><img src="/certs/ceo-award.webp" alt="" width={1400} height={933} /></figure>
            <figure className="note-mail"><img src="/certs/ceo-mail.webp" alt="" width={1020} height={250} /></figure>
          </div>
        </div>
        <div className="note-bar" aria-hidden="true"><i ref={bar} /></div>
      </div>
    </section>
  );
}
