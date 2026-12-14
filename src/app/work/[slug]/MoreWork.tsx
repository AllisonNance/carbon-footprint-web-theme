import Link from "next/link";
import { urlFor } from "@/sanity/lib/image";
import styles from "./MoreWork.module.css";

type CardMedia =
  | { _type: "image"; asset: { _ref: string; url: string }; alt?: string }
  | {
      _type: "cardVideo";
      videoUrl: string;
      alt?: string;
      autoplay?: boolean;
      loop?: boolean;
    };

/** A home page featured-work entry, as `siteSettingsQuery` returns it. */
export interface MoreWorkItem {
  _id: string;
  title: string;
  slug: string;
  client?: string;
  isPlaceholder?: boolean;
  /** Cursor pill text on hover, as on the home page cards. */
  hoverLabel?: string;
  cardMedia?: CardMedia[];
}

function CardImage({ media }: { media?: CardMedia }) {
  if (media?._type === "image") {
    const src = urlFor(media).width(1200).quality(80).auto("format").url();
    return <img src={src} alt="" />;
  }
  if (media?._type === "cardVideo" && media.videoUrl) {
    return (
      <video
        src={media.videoUrl}
        autoPlay={media.autoplay ?? true}
        loop={media.loop ?? true}
        muted
        playsInline
        aria-hidden="true"
      />
    );
  }
  return null;
}

/**
 * MoreWork — "More Work" band at the foot of a case study: a card (image,
 * title, client) for each other linked case study from the home page.
 */
export function MoreWork({ items }: { items: MoreWorkItem[] }) {
  return (
    <section className={styles.moreWork} aria-labelledby="more-work-title">
      <h2 id="more-work-title" className={styles.title}>
        More Work
      </h2>
      <ul className={styles.cards}>
        {items.map((item) => (
          <li key={item._id}>
            <Link
              href={`/work/${item.slug}`}
              className={styles.card}
              data-cursor-label={item.hoverLabel}
            >
              <div className={styles.media}>
                <CardImage media={item.cardMedia?.[0]} />
              </div>
              <h3 className={styles.cardTitle}>
                <span className={styles.titleLink}>{item.title}</span>
              </h3>
              {item.client && <p className={styles.client}>{item.client}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
