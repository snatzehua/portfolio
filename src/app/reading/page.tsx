import type { Metadata } from "next";
import SectionPage from "@/components/portfolio/section-page";
import ReadingPanel from "@/components/tab-viewer/reading-panel";

export const metadata: Metadata = { title: "Reading | Kieran Ho" };
export default function Page() {
  return <SectionPage section="reading"><ReadingPanel /></SectionPage>;
}
