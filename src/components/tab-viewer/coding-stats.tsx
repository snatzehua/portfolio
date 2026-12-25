import ExternalLink from "@/components/portfolio/external-link";
import { codeforcesStats, leetcodeStats } from "@/content/coding-stats";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A small summary table beside the timelines. One date covers both sites, so it is the older: no number looks fresher than it is. */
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
      </dl>
      <p className="meta-line"><span>Last updated <time dateTime={updated}>{dateFormat.format(new Date(`${updated}T00:00:00Z`))}</time></span></p>
    </aside>
  );
}
