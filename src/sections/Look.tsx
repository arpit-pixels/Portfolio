// A closer look: a film or a paper from the homepage, as big as the screen allows.
// It shares the dark table with the resume chooser. Click anywhere to close.
import { useEffect, useRef, type CSSProperties } from "react";

export type Seen = { name: string; note: string; video?: string; ratio?: number; poster?: string; img?: string };

export const Close = () => (
  <button type="button" className="cv-x" aria-label="Close">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
  </button>
);

export function Look({ of, done }: { of: Seen | null; done: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!of) return; box.current?.showModal(); box.current?.querySelector("video")?.play().catch(() => {}); }, [of]);
  return (
    <dialog ref={box} className="cv look" aria-label={of?.name} onClose={done} onClick={() => box.current?.close()}>
      {of && (
        <figure className="look-in">
          {of.video ? <video style={{ "--r": of.ratio } as CSSProperties} src={of.video} poster={of.poster} autoPlay muted loop playsInline /> : <img src={of.img} alt={of.name} />}
          <figcaption><strong>{of.name}</strong><span>{of.note}</span></figcaption>
        </figure>
      )}
      <Close />
    </dialog>
  );
}
