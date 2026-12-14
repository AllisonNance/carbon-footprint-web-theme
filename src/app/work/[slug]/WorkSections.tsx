"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { SectionNav } from "@components/molecules/SectionNav";
import { StickyCrumb } from "./StickyCrumb";
import styles from "./page.module.css";

// No site header on case study pages; the sticky breadcrumb bar (56px,
// see .crumbSlot in page.module.css) takes its place at the top.
const stickyOffset = 56;

interface SectionItem {
  key: string;
  navLabel: string;
  target: string;
}

interface WorkSectionsProps {
  breadcrumb?: ReactNode;
  hero: ReactNode;
  sections: SectionItem[];
  children: ReactNode;
  /** Shown after the sections, full width (e.g. More Work). Inside the
   *  layout so the sticky breadcrumb stays put while it's on screen. */
  after?: ReactNode;
}

export function WorkSections({
  breadcrumb,
  hero,
  sections,
  children,
  after,
}: WorkSectionsProps) {
  const navItems = sections.map((s) => ({
    label: s.navLabel,
    target: s.target,
  }));

  const [activeTarget, setActiveTarget] = useState(
    sections[0]?.target ?? "",
  );

  useEffect(() => {
    if (sections.length === 0) return;
    const threshold = stickyOffset + 50;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        let current = sections[0].target;
        for (const item of sections) {
          const el = document.getElementById(item.target);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= threshold) {
            current = item.target;
          }
        }
        setActiveTarget(current);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const handleNavigate = useCallback((target: string) => {
    const el = document.getElementById(target);
    if (!el) return;
    const y =
      el.getBoundingClientRect().top + window.scrollY - stickyOffset - 8;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  return (
    <div className={styles.sectionLayout}>
      {breadcrumb && <StickyCrumb>{breadcrumb}</StickyCrumb>}
      <div className={styles.heroSlot}>{hero}</div>

      <div className={styles.navSlot}>
        <SectionNav
          items={navItems}
          activeTarget={activeTarget}
          stickyOffset={stickyOffset}
          onNavigate={handleNavigate}
        />
      </div>

      <div className={styles.sections}>{children}</div>
      {after && <div className={styles.afterSlot}>{after}</div>}
    </div>
  );
}
