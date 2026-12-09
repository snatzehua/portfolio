import type { CSSProperties, ReactNode } from "react";
import w from "./cabin-window.module.css";

/*
 * The cabin window for the Norway chapter, drawn like the Worst Idea seatback: a flat object in container units that
 * holds the media in its opening. Oiled oak frame with a chamfered inner edge, a faint reflection on the glass and a sill
 * seen from just above; light from the front left. The opening takes the media's own proportions (`aspect`, width over
 * height), so a landscape photo or a portrait film both fit without cropping. Nothing around the media is transformed
 * or masked, so a photo or video inside stays pixel-aligned.
 */
export default function CabinWindow({ aspect, children }: { aspect: number; children: ReactNode }) {
  return (
    <div className={w.window} style={{ "--ar": aspect } as CSSProperties}>
      <div className={w.frame}>
        <div className={w.opening}>
          {children}
          <span className={w.glass} aria-hidden="true" />
          <span className={w.chamfer} aria-hidden="true" />
        </div>
      </div>
      <span className={w.sill} aria-hidden="true" />
    </div>
  );
}
