import Image from "next/image";
import { educationEntries } from "@/components/tab-viewer/entries/education-entries";
import { experienceEntries } from "@/components/tab-viewer/entries/experience-entries";
import { HookPlate, HookTip, PassDefs, Strap } from "./pass-drawing";
import PassSwing from "./pass-swing";
import "./home-passes.css";

/*
 * Homepage Background (author decisions, 13–14 December 2026, chosen from prototypes): every present role and the
 * current degree as small passes in clear sleeves, hung on lanyards from a row of wall hooks. Roles newest first, then
 * the degree. Each card is landscape (CR80 proportions): logo top left, start year top right ("Since 2026"; the end is
 * always Present here, so it is left out), the bold heading under them at the same height on every card, the
 * organisation along the foot. Pointing at a pass gives it a push (pass-swing.tsx). The full-width strips this
 * replaces were home-directory.tsx. Drawing in pass-drawing.tsx, styles in home-passes.css.
 */
type Pass = { key: string; heading: string; organisation: string; image: string; startYear?: number };

function passes(): Pass[] {
  // A role's heading is its title, its organisation the subtitle; for the degree, the subtitle (the degree) and title.
  const roles = experienceEntries.filter((entry) => entry.isCurrent).sort((a, b) => (b.startYear ?? 0) - (a.startYear ?? 0))
    .map((entry) => ({ key: `role-${entry.title}-${entry.subtitle}`, heading: entry.title, organisation: entry.subtitle, image: entry.image, startYear: entry.startYear }));
  const studies = educationEntries.filter((entry) => entry.endYear === "Present")
    .map((entry) => ({ key: `study-${entry.title}-${entry.subtitle}`, heading: entry.subtitle, organisation: entry.title, image: entry.image, startYear: entry.startYear }));
  return [...roles, ...studies];
}

export default function HomePasses() {
  const items = passes();
  if (items.length === 0) return null;
  return <>
    <PassDefs />
    <PassSwing className="pass-row">
      {items.map((item) => <li key={item.key} className="pass-item">
        <HookPlate />
        <div className="pass-swing" data-swing="">
          <div className="pass-sleeve" data-pass="">
            <span className="pass-slot" aria-hidden="true" />
            <span className="pass-lip" aria-hidden="true" />
            <div className="pass-card">
              <div className="pass-top">
                <Image className="pass-logo" src={item.image} alt="" width={28} height={28} />
                {item.startYear !== undefined && <p className="pass-period">Since <time dateTime={String(item.startYear)}>{item.startYear}</time></p>}
              </div>
              <h3>{item.heading}</h3>
              <p className="pass-organisation">{item.organisation}</p>
            </div>
          </div>
          <Strap />
        </div>
        <HookTip />
      </li>)}
    </PassSwing>
  </>;
}
