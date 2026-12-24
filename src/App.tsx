import { useEffect } from "react";
import { World } from "./theme/World";
import { Visitor } from "./theme/Visitor";
import { Enter } from "./theme/Enter";
import { Ask } from "./theme/Ask";
import { Router } from "./router";
import { Header } from "./sections/Header";
import { Hero } from "./hero/Hero";
import { CeoNote } from "./sections/CeoNote";
import { Projects } from "./sections/Projects";
import { Videos } from "./sections/Videos";
import { Certs } from "./sections/Certs";
import { Testimonials } from "./sections/Testimonials";
import { Closing, Footer } from "./sections/Closing";

function Home() {
  // blocks marked data-rise come up once, the first time they enter the screen
  useEffect(() => {
    const io = new IntersectionObserver((list) => {
      for (const en of list) if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-rise]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <CeoNote />
        <Projects />
        <Videos />
        <Certs />
        <Testimonials />
        <Closing />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return <><Router home={Home} /><World /><Visitor /><Ask /><Enter /></>;
}
