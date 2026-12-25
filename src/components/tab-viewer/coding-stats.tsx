import ExternalLink from "@/components/portfolio/external-link";
import { codeforcesStats, kattisStats, leetcodeStats } from "@/content/coding-stats";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dateFormat.format(new Date(`${day}T00:00:00Z`));

/** A small summary table beside the timelines. The foot's date covers the two sites refreshed weekly, so it is the
    older one; Kattis is updated by hand and carries its own date. No number looks fresher than it is. */
export default function CodingStats() {
  const updated = [codeforcesStats.asOf, leetcodeStats.asOf].sort()[0];
  return (
    <aside id="coding-stats" className="coding-stats" aria-labelledby="coding-stats-heading">
      <h2 id="coding-stats-heading">Extras</h2>
      <dl>
        <div>
          <dt><ExternalLink href={codeforcesStats.url}>Codeforces rating</ExternalLink></dt>
          <dd>{codeforcesStats.rating}</dd>
        </div>
        <div>
          <dt><ExternalLink href={leetcodeStats.url}>LeetCode solved</ExternalLink></dt>
          <dd>{leetcodeStats.solved.easy} easy</dd>
          <dd>{leetcodeStats.solved.medium} medium</dd>
          <dd>{leetcodeStats.solved.hard} hard</dd>
        </div>
        <div>
          <dt>
            <ExternalLink href={kattisStats.url}>Kattis score</ExternalLink>
            <span className="coding-stats-date">As of <time dateTime={kattisStats.asOf}>{formatDay(kattisStats.asOf)}</time></span>
          </dt>
          <dd>{kattisStats.score}</dd>
        </div>
      </dl>
      <p className="meta-line"><span>Last updated <time dateTime={updated}>{formatDay(updated)}</time></span></p>
    </aside>
  );
}
