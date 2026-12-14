"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "@carbon/icons-react";
import styles from "./BackToTop.module.css";

/** How far down (px) the page must be scrolled before the button shows. */
const SHOW_AFTER = 400;

/**
 * BackToTop — light blue round button fixed to the bottom-right corner
 * that scrolls the page back to the top. Appears once the visitor has
 * scrolled past the first screenful; hidden inside the Sanity Studio.
 */
export function BackToTop() {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio") ?? false;
  const [visible, setVisible] = useState(false);
  // How far (px) to raise the button so it rides on top of the footer
  // instead of covering it once the footer scrolls into view.
  const [lift, setLift] = useState(0);

  useEffect(() => {
    if (isStudio) return;
    const update = () => {
      setVisible(window.scrollY > SHOW_AFTER);
      // The footer's visible (dark) panel is its first child; the footer
      // element itself starts with transparent top spacing.
      const footer = document.querySelector("footer");
      const panel = footer?.firstElementChild ?? footer;
      const top = panel?.getBoundingClientRect().top ?? Infinity;
      setLift(Math.max(0, window.innerHeight - top));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isStudio, pathname]);

  if (isStudio) return null;

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      className={`${styles.button} ${visible ? styles.visible : ""}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      style={{ "--lift": `${lift}px` } as CSSProperties}
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  );
}
