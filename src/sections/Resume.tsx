// "Resume" anywhere on the site opens the same choice: two sheets on a table.
import { useRef } from "react";
import { Close } from "./Look";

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
            <div key={s.href} className="cv-one">
              <a className="cv-open" href={s.href} target="_blank" rel="noreferrer">
                <img src={s.img} alt="" width={620} height={877} loading="lazy" />
                <strong>{s.name}</strong><span>{s.note}</span>
              </a>
              <a className="cv-get" href={s.href} download aria-label={`Download ${s.name}`} title="Download">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 2.5v7.5M4.8 7 8 10.2 11.2 7M3 13.5h10" /></svg>
              </a>
            </div>
          ))}
        </div>
        <Close />
      </dialog>
    </>
  );
}
