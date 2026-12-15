"use client";

import { useEffect } from "react";

/** Sends an old in-page anchor to its new page, e.g. /writing#bookshelf to /reading (the Bookshelf became its own section
 *  on 13 December 2026). Fragments never reach the server, so next.config.ts can't redirect them. */
export default function HashRedirect({ hash, to }: { hash: string; to: string }) {
  useEffect(() => {
    const check = () => { if (location.hash === `#${hash}`) location.replace(to); };
    check();
    addEventListener("hashchange", check);
    return () => removeEventListener("hashchange", check);
  }, [hash, to]);
  return null;
}
