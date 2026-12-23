import type { ReactNode } from "react";
import { Header } from "../sections/Header";
import { Footer } from "../sections/Closing";

export function Shell({ children, solid }: { children: ReactNode; solid?: boolean }) {
  return <><Header always={solid} /><main className="work-page">{children}</main><Footer /></>;
}
