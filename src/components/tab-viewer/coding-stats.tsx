import { Link } from "next-view-transitions";
import type { ReactNode } from "react";
import ExternalLink from "@/components/portfolio/external-link";
import { codeforcesStats, contestResults, leetcodeStats } from "@/content/coding-stats";

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    ...(day ? { day: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day || 1)));
}

function Row({ title, href, result, meta }: { title: string; href: string; result?: string; meta: ReactNode }) {
  return (
    <li className="coding-row">
      <h3>{href.startsWith("/") ? <Link href={href}>{title}</Link> : <ExternalLink href={href}>{title}</ExternalLink>}</h3>
      {result && <p className="coding-result">{result}</p>}
      <p className="meta-line">{meta}</p>
    </li>
  );
}

/** Contest results first, then the two profiles, each with the date its numbers were read. */
export default function CodingStats() {
  const { rating, maxRating } = codeforcesStats;
  return (
    <ul className="coding-list">
      {contestResults.map((contest) => (
        <Row key={contest.href} title={contest.title} href={contest.href} result={contest.result}
          meta={<><span>{contest.detail}</span><time dateTime={contest.date}>{formatDate(contest.date)}</time></>} />
      ))}
      <Row title="Codeforces" href={codeforcesStats.url} result={`Rating ${rating}`}
        meta={<>{maxRating > rating && <span>Peak {maxRating}</span>}<span>As of <time dateTime={codeforcesStats.asOf}>{formatDate(codeforcesStats.asOf)}</time></span></>} />
      <Row title="LeetCode" href={leetcodeStats.url}
        result={leetcodeStats.solvedByLanguage.map(({ language, solved }) => `${solved} in ${language}`).join(", ")}
        meta={<><span>Problems solved, by language</span><span>As of <time dateTime={leetcodeStats.asOf}>{formatDate(leetcodeStats.asOf)}</time></span></>} />
    </ul>
  );
}
