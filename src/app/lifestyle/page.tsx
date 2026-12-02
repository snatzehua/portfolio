import type { Metadata } from "next";
import SectionPage from "@/components/portfolio/section-page";
import LifestylePanel from "@/components/tab-viewer/lifestyle-panel";
import LifestyleJourneys from "@/components/lifestyle-journeys/journeys";

export const metadata: Metadata = { title: "Lifestyle | Kieran Ho" };
export default async function Page({ searchParams }: { searchParams: Promise<{ preview?: string | string[] }> }) {
  // Development-only preview of the journeys redesign; production always renders the current page.
  if (process.env.NODE_ENV === "development" && (await searchParams).preview === "journeys") {
    return <SectionPage section="lifestyle"><LifestyleJourneys /></SectionPage>;
  }
  return <SectionPage section="lifestyle"><LifestylePanel /></SectionPage>;
}
