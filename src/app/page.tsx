import type { Metadata } from "next";
import { ArrowDown, TrafficCone } from "@carbon/icons-react";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import {
  PortfolioItemCard,
  PortfolioItemGrid,
} from "@components/molecules/PortfolioItemCard";
import { GlassBlocks } from "@components/atoms/GlassBlocks";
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

/** The Approach section's three principles, in order (the card shades
 *  step from light to dark blue across them). */
/** The About section's two list columns, beside the intro text. */
const ABOUT_LISTS = [
  {
    label: "Practice",
    items: [
      "Experience strategy",
      "Design systems",
      "Systems thinking",
      "Research & discovery",
      "AI prototyping",
    ],
  },
  {
    label: "Experience",
    items: [
      "Enterprise software",
      "Technical audiences",
      "Government",
      "Web",
      "Product",
    ],
  },
];

const APPROACH_PRINCIPLES = [
  {
    title: "Understand the system",
    body: "Look beyond the immediate experience to understand how decisions, dependencies, and structures create friction for people.",
  },
  {
    title: "Protect human agency",
    body: "Give people the information, context, and control they need to make informed decisions.",
  },
  {
    title: "Decide what tech should take on",
    body: "Build expertise into systems to reduce unnecessary effort and leave people free to focus on what requires their judgment, creativity, and attention.",
  },
];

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
        <GlassBlocks />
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
        <a href="#work" className={styles.heroButton}>
          Work
          <ArrowDown size={20} aria-hidden="true" />
        </a>
      </section>

      {featuredWork.length > 0 && (
        <PortfolioItemGrid
          id="work"
          className={styles.anchor}
          aria-label="Selected work"
        >
          {featuredWork.map((item) => {
            const mediaElement = buildCardMediaElement(item.cardMedia?.[0]);
            const mobileMediaElement = buildCardMediaElement(
              item.cardMediaMobile?.[0],
            );

            // Case studies, the usual kind, go unlabelled.
            const typeLabel =
              item.portfolioItemType === "overview"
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

      <section
        id="approach"
        className={`${styles.approach} ${styles.anchor}`}
        aria-labelledby="approach-title"
      >
        <GlassBlocks startAt={40} />
        <h2 id="approach-title" className={styles.approachTitle}>
          Approach
        </h2>
        <p className={styles.approachLede}>
          Three principles that guide the way I think.
        </p>

        <ul className={styles.approachCards}>
          {APPROACH_PRINCIPLES.map((principle) => (
            <li key={principle.title} className={styles.approachCard}>
              <h3 className={styles.approachCardTitle}>{principle.title}</h3>
              <p className={styles.approachCardBody}>{principle.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="about"
        className={`${styles.about} ${styles.anchor}`}
        aria-labelledby="about-title"
      >
        <div className={styles.aboutRow}>
          <div className={styles.aboutIntro}>
            <h2 id="about-title" className={styles.aboutTitle}>
              About
            </h2>
            <p className={styles.aboutLede}>
              I find my way through complicated problems by understanding how
              people, information, and technology depend on one another.
            </p>
            <p className={styles.aboutText}>
              I’m particularly interested in the evolving relationship between
              humans and technology. As our systems become increasingly
              capable, I think one of the most important questions in design is
              deciding which responsibilities we should give them and which we
              should keep for ourselves.
            </p>
            <p className={styles.aboutText}>
              Lately, I’ve been exploring that question through AI-assisted
              development, interactive prototyping, and reflecting on
              human-computer interaction history.
            </p>
          </div>

          <div className={styles.aboutLists}>
            {ABOUT_LISTS.map((list) => (
              <div key={list.label} className={styles.aboutColumn}>
                <h3 className={styles.aboutLabel}>{list.label}</h3>
                <ul className={styles.aboutList}>
                  {list.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.reading}>
          <h3 className={styles.aboutLabel}>What I’m reading</h3>
          <figure className={styles.readingBook}>
            <img
              className={styles.readingCover}
              src="/images/dream-machine-cover.jpg"
              alt="Cover of The Dream Machine by M. Mitchell Waldrop"
              width={676}
              height={1000}
            />
            <div className={styles.readingText}>
              <p className={styles.readingTitle}>The Dream Machine</p>
              <p className={styles.readingAuthor}>M. Mitchell Waldrop</p>
              <blockquote className={styles.readingQuote}>
                <p>
                  “The real significance of computing was to be found not in
                  this gadget or that gadget, but in how the technology was
                  woven into the fabric of human life — how computers could
                  change the way people thought, the way they created, the way
                  they communicated, the way they worked together, the way they
                  organized themselves, even the way they apportioned power and
                  responsibility.”
                </p>
              </blockquote>
            </div>
          </figure>
        </div>
      </section>
    </PageLayout>
  );
}
