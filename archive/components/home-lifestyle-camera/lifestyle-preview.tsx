"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Link } from "next-view-transitions";

/*
 * The homepage Lifestyle preview's one piece of state: which chapter the camera screen shows. The drawn camera and the
 * stills stay server-rendered (passed in as children); only the switch runs here. Pointing at or focusing a chapter
 * shows its still, which stays until another is chosen; nothing plays or changes by itself.
 */
const Shown = createContext<[string, Dispatch<SetStateAction<string>>] | null>(null);

function useShown() {
  const shown = useContext(Shown);
  if (!shown) throw new Error("Lifestyle preview parts must sit inside <LifestylePreview>.");
  return shown;
}

export function LifestylePreview({ initial, children }: { initial: string; children: ReactNode }) {
  const shown = useState(initial);
  return <Shown.Provider value={shown}>{children}</Shown.Provider>;
}

export function PreviewStill({ id, children }: { id: string; children: ReactNode }) {
  const [shown] = useShown();
  return <span className="lifestyle-preview-still" data-shown={shown === id || undefined}>{children}</span>;
}

export function PreviewLink({ id, href, children }: { id: string; href: string; children: ReactNode }) {
  const [shown, show] = useShown();
  return (
    <Link className="lifestyle-preview-link" href={href} data-shown={shown === id || undefined} onPointerEnter={() => show(id)} onFocus={() => show(id)}>
      {children}
    </Link>
  );
}
