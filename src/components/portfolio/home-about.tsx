import { Link } from "next-view-transitions";
import type { ReactNode } from "react";
import { aboutLines } from "@/content/about";
import { inlineItalic, inlineLink } from "@/content/inline-syntax";
import ExternalLink from "./external-link";
import "./home-about.css";

/*
 * Homepage "Some things about me" (author request, 15 December 2026): a bulletin board on the wall above Projects, a
 * brown wooden frame round a white board, lit from the front left like the rest of the room, with the author's lines
 * pinned to it, one pin each. The lines live in src/content/about.ts and are only ever the author's; with none yet the
 * board is left off the page, except in development, where a dashed note marks the spot.
 */
const tokens = new RegExp(`${inlineLink}|${inlineItalic}`, "g");

/** The line's links and italics (no maths here, so the homepage doesn't load KaTeX). */
function Line({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let position = 0;
  for (const match of text.matchAll(tokens)) {
    if (match.index > position) parts.push(text.slice(position, match.index));
    if (match[3]) parts.push(<em key={match.index}><Line text={match[3]} /></em>);
    else parts.push(match[2].startsWith("/")
      ? <Link key={match.index} href={match[2]}>{match[1]}</Link>
      : <ExternalLink key={match.index} href={match[2]} marker={false}>{match[1]}</ExternalLink>);
    position = match.index + match[0].length;
  }
  if (position < text.length) parts.push(text.slice(position));
  return <>{parts}</>;
}

export default function HomeAbout() {
  const empty = aboutLines.length === 0;
  if (empty && process.env.NODE_ENV === "production") return null;
  return <section className="home-about" id="about" aria-labelledby="overview-about">
    <div className="about-board">
      <h2 className="about-heading" id="overview-about">Some things about me</h2>
      {empty
        ? <p className="about-gap">Gap: the author&apos;s lines go here (src/content/about.ts). Shown in development only.</p>
        : <ul className="about-list">{aboutLines.map(line => <li key={line}><span className="about-pin" aria-hidden="true" /><Line text={line} /></li>)}</ul>}
    </div>
  </section>;
}
