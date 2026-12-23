// BlueStacks: old and new site on top of each other; the pointer is the seam.
import { useRef } from "react";
import { Shell } from "../Shell";
import { End, Pin, Say, seg, smooth, usePointer } from "../kit";

const S = "/shots/bluestacks/";
function Seam({ a, b, title, h = 420 }: { a: string; b: string; title?: boolean; h?: number }) {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box), x = useRef(0.5);
  return (
    <Pin h={h} className="seam" draw={(p, st, t) => {
      const w = box.current!.clientWidth, h = box.current!.clientHeight, g = ptr.current.inside ? ptr.current.x / w : 0.5 + Math.sin(t / 1500) * 0.16;
      x.current += (g - x.current) * 0.1;
      const cut = x.current * w, over = st.querySelector<HTMLElement>(".seam-old")!, back = over.firstElementChild as HTMLElement;
      // the old site slides under a window that slides the other way: nothing is laid out or painted again
      over.style.transform = `translate3d(${cut - w}px,0,0)`; back.style.transform = `translate3d(${w - cut}px,0,0)`; st.querySelector<HTMLElement>(".seam-line")!.style.transform = `translate3d(${cut}px,0,0)`;
      const ims = [...st.querySelectorAll<HTMLImageElement>("img")]; ims.forEach((im) => { im.style.width = `${w}px`; });
      const tall = ims.map((im) => im.offsetHeight); ims.forEach((im, i) => { im.style.transform = `translate3d(0,${-smooth(seg(p, 0.06, 1)) * Math.max(0, tall[i] - h)}px,0)`; });
      const c = st.querySelector<HTMLElement>(".open-copy"); if (c) c.style.opacity = String(1 - seg(p, 0.02, 0.1));
    }}>
      <div className="fill" ref={box}>
        <img src={S + b} alt="The redesigned bluestacks.com" />
        <div className="seam-old"><div className="fill"><img src={S + a} alt="The old bluestacks.com" /></div></div>
        <div className="seam-line"><i>Before</i><i>After</i></div>
      </div>
      {title && <div className="open-copy"><h1>Drag the site into<br />the <span className="tone">future.</span></h1><p>Move left and right. Then scroll.</p></div>}
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Seam a="home-before.webp" b="home-after.webp" title />
      <Say imgs={[1, 4, 2, 5, 3, 1, 4, 2].map((n) => `/shots/nowgg/p${n}.webp`)}>{"Nobody wants an emulator. They want *the* *game.*"}</Say>
      <Seam a="app-before.webp" b="app-after.webp" h={340} />
      <End id="bluestacks" role="Product designer: homepage, game page template and feature pages. Shipped 2020 to 2021." link={["Visit bluestacks.com", "https://www.bluestacks.com"]} />
    </Shell>
  );
}
