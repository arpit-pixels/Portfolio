// "Resume" anywhere on the site opens the same choice: two sheets on a table.
import { useRef } from "react";

const SHEETS = [
  { href: "/arpit-yadav-resume-volt.pdf", img: "/img/resume-volt.webp", name: "The dark one", note: "Five pages, for people" },
  { href: "/arpit-yadav-resume.pdf", img: "/img/resume-simple.webp", name: "The simple one", note: "Two pages, for print and hiring systems" },
];

export function Resume({ className, children = "Resume" }: { className?: string; children?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => box.current?.showModal()}>{children}</button>
      <dialog ref={box} className="cv" aria-label="Choose a resume" onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) box.current?.close(); }}>
        <div className="cv-in">
          {SHEETS.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
              <img src={s.img} alt="" width={620} height={877} loading="lazy" />
              <strong>{s.name}</strong><span>{s.note}</span>
            </a>
          ))}
        </div>
        <button type="button" className="cv-x" aria-label="Close">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
        </button>
      </dialog>
    </>
  );
}
