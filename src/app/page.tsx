import type { Metadata } from "next";
import { TrafficCone } from "@carbon/icons-react";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import {
  PortfolioItemCard,
  PortfolioItemGrid,
} from "@components/molecules/PortfolioItemCard";
import { getSiteChrome } from "@/lib/getSiteChrome";
import { PageLayout } from "@components/templates/PageLayout";
import styles from "./page.module.css";

interface CardMediaImage {
  _type: "image";
  asset: { _ref: string; url: string };
  alt?: string;
}

interface CardMediaVideo {
  _type: "cardVideo";
  videoUrl: string;
  alt?: string;
  autoplay?: boolean;
  loop?: boolean;
}

type CardMedia = CardMediaImage | CardMediaVideo;

interface FeaturedWorkItem {
  _id: string;
  title: string;
  slug: string;
  portfolioItemType?: string;
  client?: string;
  year?: string;
  isPlaceholder?: boolean;
  contributionTags?: string[];
  hoverLabel?: string;
  cardMedia?: CardMedia[];
  cardMediaMobile?: CardMedia[];
  categories?: string[];
  excerpt?: string;
}

interface SiteSettings {
  pageHeading?: string;
  pageDescription?: string;
  featuredWork?: FeaturedWorkItem[];
}

function buildCardMediaElement(media: CardMedia | undefined): React.ReactNode {
  if (media?._type === "image") {
    const src = urlFor(media).width(2000).quality(80).auto("format").url();
    return <img src={src} alt={media.alt || ""} />;
  }

  if (media?._type === "cardVideo" && media.videoUrl) {
    return (
      <video
        src={media.videoUrl}
        autoPlay={media.autoplay ?? true}
        loop={media.loop ?? true}
        muted
        playsInline
        aria-label={media.alt || undefined}
      />
    );
  }

  return undefined;
}

/** Revalidate every 60 seconds so Sanity edits appear quickly. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Allison Nance",
  description:
    "I bring an implementation-minded approach to UX, connecting strategy, interface design, systems thinking, and AI-assisted coding to translate ideas into experiences.",
};

export default async function HomePage() {
  const [settings, { header, footer }]: [
    SiteSettings | null,
    Awaited<ReturnType<typeof getSiteChrome>>,
  ] = await Promise.all([client.fetch(siteSettingsQuery), getSiteChrome()]);

  const featuredWork = settings?.featuredWork ?? [];

  return (
    <PageLayout hideDefaultHeader header={header} footer={footer}>
      {/* Full-width light blue band: the name in large display type, the
       *  subtitle below it and a small portrait. */}
      <section className={styles.hero} aria-labelledby="hero-name">
        <h1 id="hero-name" className={styles.heroName}>
          Allison{" "}
          {/* Stacks the name on phones so it can be set larger. */}
          <br className={styles.heroBreak} />
          Nance
        </h1>
        <div className={styles.heroBottom}>
          <p className={styles.heroLede}>
            A product designer and systems thinker with a humanist approach to
            technology.
          </p>
          <img
            className={styles.heroPortrait}
            src="/images/allison-portrait.png"
            alt=""
            width={75}
            height={75}
          />
        </div>
      </section>

      {featuredWork.length > 0 && (
        <PortfolioItemGrid aria-label="Selected work">
          {featuredWork.map((item) => {
            const mediaElement = buildCardMediaElement(item.cardMedia?.[0]);
            const mobileMediaElement = buildCardMediaElement(
              item.cardMediaMobile?.[0],
            );

            const typeLabel =
              item.portfolioItemType === "case-study"
                ? "Case Study"
                : item.portfolioItemType === "overview"
                  ? "Overview"
                  : item.portfolioItemType === "coming-soon"
                    ? "Coming Soon"
                    : undefined;

            return (
              <PortfolioItemCard
                key={item._id}
                title={item.title}
                href={item.isPlaceholder ? undefined : `/work/${item.slug}`}
                portfolioItemType={typeLabel}
                portfolioItemTypeIcon={
                  item.portfolioItemType === "coming-soon" ? (
                    <TrafficCone size={16} />
                  ) : undefined
                }
                media={mediaElement}
                mobileMedia={mobileMediaElement}
                year={item.year}
                client={item.client}
                description={item.excerpt}
                hoverLabel={item.hoverLabel}
              />
            );
          })}
        </PortfolioItemGrid>
      )}
    </PageLayout>
  );
}
