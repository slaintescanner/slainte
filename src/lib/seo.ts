import shareCard from "@/assets/slainte-social-preview.png.asset.json";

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
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: SHARE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SHARE_IMAGE },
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
}: {
  headline: string;
  description: string;
  reviewed: string;
}) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline,
      description,
      dateModified: reviewed,
      publisher: { "@type": "Organization", name: "Sláinte" },
    }),
  };
}
