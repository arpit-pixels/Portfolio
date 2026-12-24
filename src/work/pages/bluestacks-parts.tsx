// The result, drawn to count: a hundred clicks on the old button, about eighteen more on the new one.
import { Img } from "../story";

const Row = ({ n, k, says }: { n: string; k: number; says: string }) => (
  <div className="bs-row">
    <div className="bs-go"><Img n={n} alt="" /><p>{says}</p></div>
    <div className="bs-hands" role="img" aria-label={says}>{[...Array(k)].map((_, i) => <svg key={i} className={i > 99 ? "is-more" : ""} viewBox="0 0 16 20"><path d="M2 1.5v14.2l3.7-3.3 2.5 5.9 2.7-1.2-2.5-5.7h5z" /></svg>)}</div>
  </div>
);
export const Clicks = () => (
  <div className="bs-clicks" data-rise>
    <Row n="bluestacks/go-old" k={100} says="For every 100 clicks before" />
    <Row n="bluestacks/go-new" k={118} says="About 118 after" />
  </div>
);
