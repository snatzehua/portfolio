"use client";

import { Link } from "next-view-transitions";
import SiteHeader from "./site-header";
import type { NavigationGroup } from "@/content/navigation";
import "./styles.css";

export default function PortfolioFrame({ children, navigation }: { children: React.ReactNode; navigation: NavigationGroup[] }) {
  return <div className="portfolio-shell">
    {/* Route changes crossfade through the View Transitions API (next-view-transitions); see styles.css. */}
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader navigation={navigation} />
    <main className="portfolio-main" id="main-content" tabIndex={-1}>
      {children}
    </main>
    <footer className="portfolio-footer">
      <Link href="/" className="footer-name">Kieran Ho</Link>
      <nav aria-label="Contact links"><a href="https://github.com/snatzehua" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href="https://www.linkedin.com/in/kieranhch" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="mailto:snatzehua@gmail.com">Email <span aria-hidden="true">↗</span></a></nav>
      {process.env.NODE_ENV === "development" && <Link href="/edit">Edit content</Link>}
      <a href="#main-content">Back to top <span aria-hidden="true">↑</span></a>
    </footer>
  </div>;
}
