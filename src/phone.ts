// What is different on a phone, in one place. The layout itself is in styles/phone.css.
export const PHONE = matchMedia("(max-width: 760px)").matches;
export const TOUCH = !matchMedia("(hover: hover)").matches;

// these films and stills have a phone-size copy under /m (tools/phone-media.sh)
const SMALL = /^\/(hero\/.*\.(mp4|jpg)|videos\/(diorama|breakdown|dark|mausaji|pigeon|gary|great|squeezed|future)\.(mp4|jpg)|shots\/breakdown\/(cut|desk)\.(mp4|jpg)|shots\/channels\/(nani|block|spotlight|redpen)\.(mp4|jpg)|shots\/studio\/studio-\w+\.mp4|shots\/hoichoi\/p\d+\.webp)$/;
export const lite = (src: string) => (PHONE && SMALL.test(src) ? "/m" + src : src);

/** For a `ref`: css animations inside rest while it is off screen. A drifting wall nobody sees still makes
    the browser build a new picture of the whole page every frame. */
export const rests = (el: HTMLElement | null) => {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => el.classList.toggle("is-away", !e.isIntersecting), { rootMargin: "120px" });
  io.observe(el);
  return () => io.disconnect();
};

/** Hints written for a mouse, said for a finger. */
export const tapped = (s: string) => (TOUCH ? s.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap").replace("Move over", "Slide over") : s);
