"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import SiteHeader from "./site-header";
import type { NavigationGroup } from "@/content/navigation";
import "./styles.css";

// Section index pages share the 1120px column, so their headers stay put and only the content below fades.
const sectionIndexes = new Set(["/projects", "/writing", "/experience", "/lifestyle"]);
const entrance = { duration: 180, easing: "cubic-bezier(.22, .61, .36, 1)" };

/** Everything after `header`, walking up to `root`, so the header itself stays steady. */
function contentAfter(header: Element, root: Element) {
  const targets: Element[] = [];
  for (let node: Element | null = header; node && node !== root; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) targets.push(next);
  }
  return targets;
}

/*
 * A near-crossfade on client navigation. It starts in a layout effect, before the first paint and
 * after Next has applied its own scroll, and never delays the navigation itself. With a URL fragment
 * only the opacity changes, so native fragment scrolling lands on the final layout.
 */
function PageEntrance({ pathname, entered, children }: { pathname: string; entered: React.MutableRefObject<string | null>; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [previous] = useState(() => entered.current);
  useLayoutEffect(() => {
    entered.current = pathname;
    const element = root.current;
    // Skip the first load and reduced-motion visitors.
    if (!element || previous === null || previous === pathname || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = sectionIndexes.has(pathname) ? element.querySelector("header.section-heading") : null;
    const targets = header ? contentAfter(header, element) : [element];
    const from = window.location.hash ? { opacity: .001 } : { opacity: .001, transform: "translateY(4px)" };
    const to = window.location.hash ? { opacity: 1 } : { opacity: 1, transform: "none" };
    const animations = targets.map((target) => target.animate([from, to], entrance));
    return () => animations.forEach((animation) => animation.cancel());
  }, [pathname, entered, previous]);
  return <div ref={root} className="page-transition">{children}</div>;
}

export default function PortfolioFrame({ children, navigation }: { children: React.ReactNode; navigation: NavigationGroup[] }) {
  const pathname = usePathname();
  const entered = useRef<string | null>(null);
  return <div className="portfolio-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader navigation={navigation} />
    <main className="portfolio-main" id="main-content" tabIndex={-1}>
      <PageEntrance key={pathname} pathname={pathname} entered={entered}>{children}</PageEntrance>
    </main>
    <footer className="portfolio-footer">
      <Link href="/" className="footer-name">Kieran Ho</Link>
      <nav aria-label="Contact links"><a href="https://github.com/snatzehua" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href="https://www.linkedin.com/in/kieranhch" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="mailto:snatzehua@gmail.com">Email <span aria-hidden="true">↗</span></a></nav>
      {process.env.NODE_ENV === "development" && <Link href="/edit">Edit content</Link>}
      <a href="#main-content">Back to top <span aria-hidden="true">↑</span></a>
    </footer>
  </div>;
}
