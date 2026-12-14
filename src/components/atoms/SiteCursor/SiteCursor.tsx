"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./SiteCursor.module.css";

interface Point {
  x: number;
  y: number;
}

/**
 * SiteCursor — swaps the system cursors for pixel-art ones (arrow,
 * pointing hand over links and buttons, I-beam over text fields; see
 * SiteCursor.module.css) and shows a labeled pill next to the pointer
 * over elements with a `data-cursor-label` attribute (e.g. portfolio
 * cards; light blue, or navy with `data-cursor-tone="purple"`).
 * Desktop-mouse only (`hover: hover` + `pointer: fine`); does nothing on
 * touch devices or inside the Sanity Studio.
 */
export function SiteCursor() {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio") ?? false;

  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState<Point>({ x: 0, y: 0 });
  const [label, setLabel] = useState<string | null>(null);
  const [labelTone, setLabelTone] = useState<string | null>(null);

  const lastPointerRef = useRef<Point | null>(null);

  useEffect(() => {
    if (isStudio) return;
    setEnabled(
      window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    );
  }, [isStudio]);

  useEffect(() => {
    if (!enabled || isStudio) return;

    const root = document.documentElement;
    root.classList.add(styles.pixelCursors);

    /** Show the label of the labeled element under the pointer, if any. */
    const updateForTarget = (target: Element | null) => {
      const labelTarget = target?.closest<HTMLElement>("[data-cursor-label]");
      setLabel(labelTarget?.dataset.cursorLabel ?? null);
      setLabelTone(labelTarget?.dataset.cursorTone ?? null);
    };

    const handleMove = (event: MouseEvent) => {
      const point = { x: event.clientX, y: event.clientY };
      lastPointerRef.current = point;
      setPos(point);
      updateForTarget(event.target instanceof Element ? event.target : null);
    };

    // Scrolling moves the page under a still mouse without firing
    // mousemove, so re-check what's under the pointer after each scroll
    // event — otherwise a card's label would follow the cursor down the
    // page. (Browsers already fire scroll at most once per frame.)
    const handleScroll = () => {
      const point = lastPointerRef.current;
      if (!point) return;
      updateForTarget(document.elementFromPoint(point.x, point.y));
    };

    const handleLeave = () => {
      lastPointerRef.current = null;
      setLabel(null);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true, // also catch scrolling inside scrollable elements
    });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      root.classList.remove(styles.pixelCursors);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, isStudio]);

  if (!enabled || isStudio || !label) return null;

  return (
    <div
      className={styles.cursor}
      style={{ left: pos.x, top: pos.y }}
      aria-hidden
    >
      <span
        className={[
          styles.label,
          labelTone === "purple" && styles.labelPurple,
          "type-label-01",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {label}
      </span>
    </div>
  );
}
