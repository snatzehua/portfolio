import type { CSSProperties } from "react";
import { Photo, type Shot } from "./scene";
import c from "./credential.module.css";

/*
 * The author's own pilgrim credential (Credencial del Peregrino) from the Camino Inglés, Ferrol to Santiago, 4–8 June
 * 2026: the cover, the four stamped pages and the back cover, straightened from the author's photographs at their card
 * corners, keeping the real page edges but none of the background (6 December 2026). The phone
 * number and the personal registration QR code on the first page are painted out; nothing else is altered.
 *
 * It is an accordion. Closed, the cover lies on top of page 2; the cover is the back of page 1, so opening it like a book
 * lays page 1 out on the left. Page 3 is folded behind page 2 and swings out to the right about their shared fold; page 4
 * lies folded on page 3 and swings out last, its back (the back cover) turning past on the way. Every page is a Photo, so each opens full size in the shared viewer.
 * Scroll phases and layout: credential.module.css (the scene sets --c, --u3 and --u4 from 0 to 1).
 */
const cover: Shot = { src: "/images/lifestyle/credential-cover.webp", alt: "Pilgrim credential, front cover: Credencial del Peregrino, Catedral de Santiago" };
const back: Shot = { src: "/images/lifestyle/credential-back.webp", alt: "Pilgrim credential, back cover: the pilgrim's prayer and blessing, with the marks of the Pilgrim's Office and the Cathedral chapter" };
const pages: Shot[] = [
  { src: "/images/lifestyle/credential-1.webp", alt: "Pilgrim credential, first page: the pilgrim's name and the Santiago pilgrim office's stamp, 8 June 2026" },
  { src: "/images/lifestyle/credential-2.webp", alt: "Pilgrim credential, stamps from Ferrol, Fene, Cabanas and Betanzos, 4 and 5 June 2026" },
  { src: "/images/lifestyle/credential-3.webp", alt: "Pilgrim credential, stamps from bars, a chapel and an inn along the Camino Inglés, 6 June 2026" },
  { src: "/images/lifestyle/credential-4.webp", alt: "Pilgrim credential, stamps from Bruma to the pilgrim office in Santiago, 6 to 8 June 2026" },
];

const sizes = "(max-width: 700px) 46vw, 20vw";
// The cover is shown larger while closed (--grow), so it asks for a bigger image.
const coverSizes = "(max-width: 700px) 70vw, 34vw";
const Face = ({ shot, back, big }: { shot: Shot; back?: boolean; big?: boolean }) => (
  <div className={`${c.face} ${back ? c.back : ""}`}><Photo {...shot} aspect="1000 / 1480" sizes={big ? coverSizes : sizes} /><span className={c.shade} aria-hidden="true" /></div>
);
const Blank = () => <div className={`${c.face} ${c.back} ${c.blank}`} aria-hidden="true"><span className={c.shade} /></div>;

export default function Credential({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`${c.credential} ${className ?? ""}`} style={style}>
      {/* In reading order for the viewer and keyboard: cover, page 1 (the cover's back), pages 2–4. Page 2 stays put. */}
      <div className={`${c.leaf} ${c.cover}`}><Face shot={cover} big /><Face shot={pages[0]} back /></div>
      <div className={`${c.leaf} ${c.page2}`}><Face shot={pages[1]} /><Blank /></div>
      <div className={`${c.leaf} ${c.page3}`}>
        <Face shot={pages[2]} /><Blank />
        <div className={`${c.leaf} ${c.page4}`}><Face shot={pages[3]} /><Face shot={back} back /></div>
      </div>
    </div>
  );
}
