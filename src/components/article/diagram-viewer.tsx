"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import "./diagram-viewer.css";
import ExternalLink from "@/components/portfolio/external-link";
import { useModalDialog } from "@/components/portfolio/use-modal-dialog";

export default function DiagramViewer({ src, alt: altText, caption, width, height, narrow = false }: {
  src: string;
  /** The image's alt text; falls back to the caption. */
  alt?: string;
  caption?: string;
  width: number;
  height: number;
  narrow?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(1);
  const alt = altText ?? caption ?? "Technical implementation diagram";

  const { open: openDialog, close, dialogProps } = useModalDialog(() => setOpen(false));
  function show() {
    setZoom(1);
    openDialog();
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const element = viewport.current;
    if (!element) return;
    function resize() {
      const bounds = element!.getBoundingClientRect();
      setFit(Math.min((bounds.width - 32) / width, (bounds.height - 32) / height, 1));
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, width, height]);

  useEffect(() => {
    if (viewport.current) { viewport.current.scrollTop = 0; viewport.current.scrollLeft = 0; }
  }, [zoom]);

  return (
    <figure className={`article-figure${narrow ? " article-figure-narrow" : ""}`}>
      <button type="button" className="diagram-viewer-trigger" onClick={show} aria-label={`Expand diagram: ${alt}`} aria-haspopup="dialog">
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 760px) 90vw, 760px" className="article-image" />
        <span className="diagram-viewer-hint" aria-hidden="true">Expand diagram</span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      <ExternalLink href={src} className="article-diagram-open">Open original image</ExternalLink>
      <dialog {...dialogProps} className="diagram-viewer-dialog" aria-labelledby={labelId} aria-describedby={descriptionId}>
        <div className="diagram-viewer-shell">
          <div className="diagram-viewer-heading">
            <h2 id={labelId}>Technical diagram</h2>
            <button type="button" className="button diagram-viewer-close" onClick={close} autoFocus aria-label="Close diagram">Close <span aria-hidden="true">×</span></button>
          </div>
          <div className="diagram-viewer-toolbar" aria-label="Diagram zoom controls">
            <button type="button" className="button" onClick={() => setZoom(value => Math.max(.5, value / 1.5))} disabled={zoom <= .5} aria-label="Zoom out">−</button>
            <output aria-live="polite" aria-label="Zoom relative to fitted view">{Math.round(zoom * 100)}%</output>
            <button type="button" className="button" onClick={() => setZoom(value => Math.min(8, value * 1.5))} disabled={zoom >= 8} aria-label="Zoom in">+</button>
            <button type="button" className="button" onClick={() => setZoom(1)}>Fit</button>
            <span className="diagram-viewer-scroll-hint">Scroll to explore when zoomed</span>
          </div>
          <div ref={viewport} className="diagram-viewer-viewport" tabIndex={0} aria-label="Diagram image; scroll to explore">
            {open && <div className="diagram-viewer-canvas" style={{ minWidth: width * fit * zoom + 32, minHeight: height * fit * zoom + 32 }}>
              <Image src={src} alt={alt} width={width} height={height} unoptimized className="diagram-viewer-image" style={{ width: width * fit * zoom, height: height * fit * zoom }} />
            </div>}
          </div>
          <p id={descriptionId} className="diagram-viewer-caption">{caption ?? "Use the zoom controls to inspect the implementation diagram."}</p>
        </div>
      </dialog>
    </figure>
  );
}
