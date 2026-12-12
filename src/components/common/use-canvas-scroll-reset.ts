"use client";

import { type RefObject, useEffect } from "react";

/**
 * For a layout whose content scrolls inside its own panel (the inset canvas).
 * Next.js would scroll that panel only as far as the new page's first
 * element, hiding its top padding, so jump to the top as soon as a link to
 * another page is followed, or on back and forward. The new page then starts
 * in view and Next.js leaves the scroll alone.
 */
export function useCanvasScrollReset(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const toTop = () => ref.current?.scrollTo(0, 0);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      if (!link || link.target === "_blank" || event.defaultPrevented) return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        url.pathname !== window.location.pathname
      )
        toTop();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", toTop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", toTop);
    };
  }, [ref]);
}
