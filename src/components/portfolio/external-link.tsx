import type { AnchorHTMLAttributes, ReactNode } from "react";

type ExternalLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel" | "children"> & {
  href: string;
  children: ReactNode;
  /** The visible "↗" after the text. Off inside article prose, where links are already underlined. */
  marker?: boolean;
};

/**
 * Every link that opens in a new tab: "↗" after the text (hidden from screen readers) and a screen-reader note that
 * it opens a new tab. Links that stay in the page, such as "Expand diagram", carry no arrow.
 */
export default function ExternalLink({ href, children, marker = true, ...rest }: ExternalLinkProps) {
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
    {children}{marker && <> <span aria-hidden="true">↗</span></>}<span className="sr-only"> (opens in a new tab)</span>
  </a>;
}
