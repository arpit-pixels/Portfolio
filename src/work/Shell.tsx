import { useEffect, useRef, type ReactNode } from "react";
import { Header } from "../sections/Header";
import { Footer } from "../sections/Closing";

export function Shell({ children, solid }: { children: ReactNode; solid?: boolean }) {
  const main = useRef<HTMLElement>(null);
  // blocks marked data-rise come up once, the first time they enter the screen
  useEffect(() => {
    const io = new IntersectionObserver((list) => {
      for (const en of list) if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    main.current!.querySelectorAll("[data-rise]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return <div className="story"><Header always={solid} /><main ref={main} className="work-page">{children}</main><Footer /></div>;
}
