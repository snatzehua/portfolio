import { Link } from "next-view-transitions";
import PortfolioShell from "@/components/portfolio/portfolio-shell";

export default function NotFound() {
  return <PortfolioShell section="projects"><div className="section-page not-found"><p className="eyebrow">404 / A missing page</p><h1>This one isn&apos;t here.</h1><p>The link may have changed. You can find the current work in Projects.</p><Link href="/projects" className="back-link"><span aria-hidden="true">←</span> Back to Projects</Link></div></PortfolioShell>;
}
