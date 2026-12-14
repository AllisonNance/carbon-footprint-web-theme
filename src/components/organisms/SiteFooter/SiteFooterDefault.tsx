"use client";

import { FavoriteFilled, Location, Time } from "@carbon/icons-react";
import { SiteFooter, type SiteFooterNavItem, type SiteFooterInfoItem } from "./SiteFooter";
import styles from "./SiteFooter.module.css";

export interface SiteFooterDefaultProps {
  /** Footer links from Sanity. Falls back to defaults. */
  links?: SiteFooterNavItem[];
  /** Location text. */
  location?: string;
  /** Timezone text. */
  timezone?: string;
}

export function SiteFooterDefault({
  links,
  location,
  timezone,
}: SiteFooterDefaultProps) {
  const footerLinks = links ?? [{ label: "Privacy", href: "/privacy" }];

  const infoItems: SiteFooterInfoItem[] = [];
  if (location) {
    infoItems.push({ icon: <Location size={20} />, text: location });
  }
  if (timezone) {
    infoItems.push({ icon: <Time size={20} />, text: timezone });
  }

  // Fallback if nothing from Sanity
  if (infoItems.length === 0) {
    infoItems.push(
      { icon: <Location size={20} />, text: "Birmingham, AL area" },
      { icon: <Time size={20} />, text: "Central time zone" },
    );
  }

  return (
    <SiteFooter
      brandName="Allison Nance"
      tagline={
        <span className={styles.credit}>
          Designed and built with{" "}
          <FavoriteFilled
            className={styles.heart}
            size={16}
            aria-label="love"
            role="img"
          />{" "}
          by Allison.
        </span>
      }
      links={footerLinks}
      infoItems={infoItems}
    />
  );
}
