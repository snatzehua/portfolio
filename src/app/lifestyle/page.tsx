import type { Metadata } from "next";
import SectionPage from "@/components/portfolio/section-page";
import LifestyleJourneys from "@/components/lifestyle-journeys/journeys";

export const metadata: Metadata = { title: "Lifestyle | Kieran Ho" };

/* The development-only ?preview=proto (the station-platform Japan prototype) went with the Japan chapter on 9 December 2026. */
export default function Page() {
  return <SectionPage section="lifestyle"><LifestyleJourneys /></SectionPage>;
}
