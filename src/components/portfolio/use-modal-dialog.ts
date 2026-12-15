"use client";

import { useCallback, useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";

/**
 * One behaviour for the site's modal dialogs (photo viewer, films, technical diagrams). `open()` remembers what had
 * focus and shows the native modal; while it is open the page behind can't scroll (the scrollbar's width is kept, so
 * nothing shifts) and Tab stays inside; a click on the backdrop closes it; on close, focus returns to the opener and
 * `onClosed` runs. Escape is the browser's. Spread `dialogProps` on the <dialog>; a component with its own keys calls
 * `dialogProps.onKeyDown` from its handler.
 */
export function useModalDialog(onClosed?: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const restore = useRef<(() => void) | null>(null);
  const closed = useRef(onClosed);
  closed.current = onClosed;

  const unlock = useCallback(() => { restore.current?.(); restore.current = null; }, []);
  const open = useCallback(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element.showModal();
    if (restore.current) return;
    // The lock sits on <html>: it scrolls the page (globals.css gives it overflow-x: clip, so body overflow can't).
    // globals.css also keeps the scrollbar's gutter (scrollbar-gutter: stable), so hiding the overflow normally frees no
    // width; padding makes up whatever it does free (a browser without scrollbar-gutter).
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    // Measured on <body>'s laid-out width: with the gutter kept, Chrome's clientWidth on <html> still grows.
    const before = document.body.getBoundingClientRect().width;
    root.style.overflow = "hidden";
    const freed = document.body.getBoundingClientRect().width - before;
    if (freed > 0) root.style.paddingRight = `${parseFloat(getComputedStyle(root).paddingRight) + freed}px`;
    restore.current = () => { root.style.overflow = overflow; root.style.paddingRight = paddingRight; };
  }, []);
  const close = useCallback(() => dialog.current?.close(), []);
  useEffect(() => unlock, [unlock]);

  const dialogProps = {
    ref: dialog,
    onClose: () => {
      unlock();
      closed.current?.();
      opener.current?.focus({ preventScroll: true });
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => { if (event.target === event.currentTarget) close(); },
    onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => {
      if (event.key !== "Tab") return;
      const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]');
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    },
  };
  return { open, close, dialogProps };
}
