"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./page.module.css";

/**
 * StickyCrumb — the case study breadcrumb. It rests at the top of the
 * content and sticks to the top of the window once scrolled past; only
 * while stuck does it get its full-width background and bottom rule.
 */
export function StickyCrumb({
  children,
  narrow = false,
}: {
  children: ReactNode;
  /** Password page: keep it on the 600px title column. */
  narrow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      // Sticky top is 0: it's stuck once its resting spot scrolls past.
      setStuck(window.scrollY > 0 && el.getBoundingClientRect().top <= 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={[
        styles.crumbSlot,
        narrow ? styles.crumbSlotNarrow : "",
        stuck ? styles.crumbStuck : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
