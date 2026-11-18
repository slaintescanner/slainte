import shareCard from "@/assets/slainte-social-preview.png.asset.json";
import { JOURNAL } from "@/lib/journal";

const SITE_ORIGIN = "https://tryslainte.com";
const SHARE_IMAGE = `${SITE_ORIGIN}${shareCard.url}`;

export type MetaEntry = Record<string, string>;

export function pageHead({
  title,
  description,
  path,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  type?: string;
}) {
  const url = `${SITE_ORIGIN}${path}`;
  const hero = JOURNAL[path]?.image;
  const image = hero ? new URL(hero, SITE_ORIGIN).toString() : SHARE_IMAGE;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
    ] as MetaEntry[],
    links: [{ rel: "canonical", href: url }],
  };
}

export type Crumb = { label: string; to: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.label,
        item: new URL(crumb.to, SITE_ORIGIN).toString(),
      })),
    }),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    }),
  };
}

export function articleJsonLd({
  headline,
  description,
  reviewed,
  path,
  images,
}: {
  headline: string;
  description: string;
  reviewed: string;
  path?: string;
  /** Optional 1:1, 4:3 and 16:9 renditions of the hero; defaults to the share image. */
  images?: string[];
}) {
  const entry = path ? JOURNAL[path] : undefined;
  const url = path ? `${SITE_ORIGIN}${path}` : undefined;
  const image = images?.length
    ? images.map((src) => new URL(src, SITE_ORIGIN).toString())
    : entry?.image
      ? new URL(entry.image, SITE_ORIGIN).toString()
      : SHARE_IMAGE;
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline,
      description,
      datePublished: entry?.published ?? reviewed,
      dateModified: entry?.updated ?? reviewed,
      author: { "@type": "Organization", name: "Sláinte Editorial", url: SITE_ORIGIN },
      publisher: {
        "@type": "Organization",
        name: "Sláinte",
        url: SITE_ORIGIN,
        logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/favicon.png` },
      },
      image,
      ...(url ? { mainEntityOfPage: { "@type": "WebPage", "@id": url } } : {}),
    }),
  };
}
