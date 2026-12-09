import type { ReactNode } from "react";
import k from "./kakejiku.module.css";

/*
 * A hanging scroll (kakejiku) mounted in the three-part style: a top cloth (ten) twice the depth of the
 * bottom cloth (chi), two hanging strips (futai), a pale middle border
 * (chū-beri) round the work, gold brocade bands (ichimonji) above and below it, the top stave (hassō)
 * with two metal rings for the cord, and the roller (jiku) wrapped in the bottom cloth with turned end
 * knobs. It hangs from a cord on a wall nail. The film is the work itself. Nothing here is transformed or
 * masked: the film stays pixel-aligned inside a 2px black inset.
 */
export default function Kakejiku({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${k.kakejiku} ${className ?? ""}`}>
      <svg className={k.hanger} viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
        <path d="M22 14 50 2.2 78 14" fill="none" stroke="#4a3626" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={k.nail} aria-hidden="true" />
      <div className={k.mount}>
        <span className={k.rod} aria-hidden="true"><i className={k.kan} /><i className={k.kan} /></span>
        <div className={k.ten} aria-hidden="true"><span className={k.futai} /><span className={k.futai} /></div>
        <div className={k.naka}>
          <span className={k.ichimonji} aria-hidden="true" />
          <div className={k.work}>{children}</div>
          <span className={`${k.ichimonji} ${k.ichimonjiLow}`} aria-hidden="true" />
        </div>
        <div className={k.chi} aria-hidden="true" />
        <span className={k.roller} aria-hidden="true" />
      </div>
    </div>
  );
}
