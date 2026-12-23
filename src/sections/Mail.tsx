// "Email" anywhere on the site opens the same choice. A plain mail link opens whatever the device calls its mail app,
// often one its owner never set up, and the page cannot know which one they use: so they say. The address is there to copy too.
import { useRef, useState, type ReactNode } from "react";
import { TOUCH } from "../phone";

export const MAIL = "arpit.uxdesign@gmail.com";
const to = encodeURIComponent(MAIL);
// on a phone Gmail and Outlook are apps, and its own mail link already leads to the one that was chosen there
const WAYS: [name: string, href: string][] = [
  ...(TOUCH ? [] : [["Gmail", `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`], ["Outlook", `https://outlook.office.com/mail/deeplink/compose?to=${to}`]] as [string, string][]),
  ["Mail app", `mailto:${MAIL}`],
];

export function Mail({ className, children = "Email" }: { className?: string; children?: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null), text = useRef<HTMLParagraphElement>(null), [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(MAIL); setCopied(true); }
    catch { getSelection()?.selectAllChildren(text.current!); }   // not allowed to copy: leave it selected
  };
  return (
    <>
      <button type="button" className={className} onClick={() => { setCopied(false); box.current?.showModal(); }}>{children}</button>
      <dialog ref={box} className="mail" aria-label="Email Arpit" onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}>
        <div className="mail-in">
          <p ref={text}>{MAIL}</p>
          <button type="button" className="btn btn-volt" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy address"}</span></button>
          <div className="mail-ways">
            {WAYS.map(([name, href]) => <a key={name} className="btn btn-ghost" href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} onClick={() => box.current?.close()}>{name}</a>)}
          </div>
        </div>
      </dialog>
    </>
  );
}
