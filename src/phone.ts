// What is different on a phone, in one place. The layout itself is in styles/phone.css.
export const PHONE = matchMedia("(max-width: 760px)").matches;
export const TOUCH = !matchMedia("(hover: hover)").matches;

// these films and stills have a phone-size copy under /m (tools/phone-media.sh)
const SMALL = /^\/(hero\/.*\.(mp4|jpg)|videos\/(diorama|breakdown)\.(mp4|jpg)|shots\/breakdown\/(cut|desk)\.(mp4|jpg)|shots\/channels\/(nani|block|spotlight|redpen)\.(mp4|jpg)|shots\/studio\/studio-\w+\.mp4|shots\/hoichoi\/p\d+\.webp)$/;
export const lite = (src: string) => (PHONE && SMALL.test(src) ? "/m" + src : src);

/** Hints written for a mouse, said for a finger. */
export const tapped = (s: string) => (TOUCH ? s.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap").replace("Move over", "Slide over") : s);
