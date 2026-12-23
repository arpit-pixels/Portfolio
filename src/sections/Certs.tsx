import { useRef, useState } from "react";
import { Look, type Seen } from "./Look";
import { Swipe } from "./Swipe";

const CERTS = [
  { ratio: "1500 / 1060", img: "/certs/iitd-design-thinking.webp", label: "IIT Delhi, 2021", course: "Design Thinking and Innovation", meta: "Design thinking applied to social-impact problems" },
  { ratio: "1429 / 1072", img: "/certs/ixdf-design-thinking.webp", label: "IxDF, 2019", course: "Design Thinking: The Beginner's Guide", meta: "Distinction, top 10% in class" },
  { ratio: "1430 / 1072", img: "/certs/ixdf-mobile-ux.webp", label: "IxDF, 2017", course: "Mobile User Experience (UX) Design", meta: "Where the move from iOS to UX started" },
];
const EDU = [
  { title: "Master of Computer Application", inst: "BITs, Noida" },
  { title: "Bachelor of Science, Computer Science", inst: "SGGS, University of Delhi" },
];

export function Certs() {
  const row = useRef<HTMLDivElement>(null), [big, setBig] = useState<Seen | null>(null);
  return (
    <section className="sec certs" id="certificates">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title" data-rise>Papers on the <span className="tone">wall.</span></h2>
          <p className="sec-note" data-rise>A computer science base, then design thinking on top. It is why I talk to engineers in their own language.</p>
        </div>
        <figure className="cert cert--award" data-rise>
          <div className="cert-paper"><img src="/certs/ceo-award.webp" alt="CEO Appreciation Award, presented to Arpit Yadav by Rosen Sharma, CEO, now.gg" loading="lazy" width={1400} height={933} />
            <button type="button" className="hit" aria-label="See the CEO Appreciation Award bigger" onClick={() => setBig({ name: "CEO Appreciation Award", note: "Signed by Rosen Sharma, CEO, now.gg", img: "/certs/ceo-award.webp" })} /></div>
          <figcaption>
            <strong>CEO Appreciation Award</strong>
            <span>For “exceptional creativity, dedication, and remarkable contribution to creating a fantastic website design.” Signed by Rosen Sharma, CEO, now.gg.</span>
          </figcaption>
        </figure>
        <div className="cert-fan" ref={row}>
          {CERTS.map((c, i) => (
            <figure key={c.img} className={`cert cert--${i}`} style={{ ["--d" as string]: i }} data-rise>
              <div className="cert-paper"><img src={c.img} alt={`${c.course} certificate`} loading="lazy" style={{ aspectRatio: c.ratio }} />
                <button type="button" className="hit" aria-label={`See ${c.course} bigger`} onClick={() => setBig({ name: c.course, note: c.label, img: c.img })} /></div>
              <figcaption>
                <strong>{c.course}</strong>
                <span>{c.label}. {c.meta}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Swipe row={row} />
        <Look of={big} done={() => setBig(null)} />
        <div className="edu">
          {EDU.map((e, i) => (
            <div key={e.title} className="edu-row" style={{ ["--d" as string]: i }} data-rise>
              <strong>{e.title}</strong>
              <span>{e.inst}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
