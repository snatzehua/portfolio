import ExternalLink from "@/components/portfolio/external-link";
import { codeforcesStats, kattisStats, leetcodeStats } from "@/content/coding-stats";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** One quiet line of coding stats under the Background title. Its single date is the latest of the three sources'. */
export default function CodingStats() {
  const updated = [codeforcesStats, leetcodeStats, kattisStats].map(({ asOf }) => asOf).sort().at(-1)!;
  const { easy, medium, hard } = leetcodeStats.solved;
  return (
    <aside id="coding-stats" className="coding-stats" aria-label="Coding stats">
      <p><ExternalLink href={codeforcesStats.url}>Codeforces</ExternalLink> <strong>{codeforcesStats.rating}</strong></p>
      <p><ExternalLink href={leetcodeStats.url}>LeetCode</ExternalLink> <strong>{easy + medium + hard} solved</strong></p>
      <p><ExternalLink href={kattisStats.url}>Kattis</ExternalLink> <strong>{kattisStats.score}</strong></p>
      <p className="meta-line"><span>Updated <time dateTime={updated}>{dateFormat.format(new Date(`${updated}T00:00:00Z`))}</time></span></p>
    </aside>
  );
}
