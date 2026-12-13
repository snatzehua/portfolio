"use client";

import { Link } from "next-view-transitions";
import SiteHeader from "./site-header";
import ExternalLink from "./external-link";
import NativeMediaLimit from "./native-media-limit";
import type { NavigationGroup } from "@/content/navigation";
// Base first, then one file per area; the order is the cascade (see the note at the top of styles.css).
import "./styles.css";
import "./home.css";
import "./projects.css";
import "./writing-index.css";
import "./reading.css";
import "./background.css";
import "./photo-dialog.css";
import "./article.css";

export default function PortfolioFrame({ children, navigation }: { children: React.ReactNode; navigation: NavigationGroup[] }) {
  return <div className="portfolio-shell">
    {/* Route changes crossfade through the View Transitions API (next-view-transitions); see styles.css. */}
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader navigation={navigation} />
    <NativeMediaLimit />
    <main className="portfolio-main" id="main-content" tabIndex={-1}>
      {children}
    </main>
    <footer className="portfolio-footer">
      <Link href="/" className="footer-name">Kieran Ho</Link>
      <nav aria-label="Contact links"><ExternalLink href="https://github.com/snatzehua">GitHub</ExternalLink><ExternalLink href="https://www.linkedin.com/in/kieranhch">LinkedIn</ExternalLink><a href="mailto:snatzehua@gmail.com">Email <span aria-hidden="true">↗</span></a></nav>
      {process.env.NODE_ENV === "development" && <Link href="/edit">Edit content</Link>}
      <a href="#main-content">Back to top <span aria-hidden="true">↑</span></a>
    </footer>
  </div>;
}
