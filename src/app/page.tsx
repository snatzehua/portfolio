import type { Metadata } from "next";
import PortfolioShell from "@/components/portfolio/portfolio-shell";
import ScrollMemory from "@/components/portfolio/scroll-memory";
import HomeOverview from "@/components/portfolio/home-overview";

export const metadata: Metadata = { title: "Kieran Ho | Projects, lifestyle & writing" };

// Legacy ?section= URLs redirect in next.config.ts, so this page stays static and the Overview tab is prefetched.
export default function Home() {
  return (
    <PortfolioShell section="home">
      <ScrollMemory section="overview" />
      <HomeOverview />
    </PortfolioShell>
  );
}
