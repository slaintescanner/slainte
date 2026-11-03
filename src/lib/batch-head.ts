import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { publishedOf, type BatchArticle } from "@/lib/journal-batch";

const SITE = "https://tryslainte.com";

export function batchHead(article: BatchArticle) {
  const crumbs = article.landing
    ? [
        { label: "Home", to: "/" },
        { label: article.h1, to: article.slug },
      ]
    : [
        { label: "Home", to: "/" },
        { label: "Journal", to: "/media" },
        { label: article.h1, to: article.slug },
      ];
  const scripts = [breadcrumbJsonLd(crumbs)];
  if (article.landing) {
    scripts.push({
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: article.seoTitle,
        description: article.description,
        url: `${SITE}${article.slug}`,
      }),
    });
  } else {
    scripts.push(
      articleJsonLd({
        headline: article.h1,
        description: article.description,
        path: article.slug,
        reviewed: publishedOf(article),
      }),
    );
  }
  if (article.faq.length) scripts.push(faqJsonLd(article.faq));
  const head = pageHead({
      title: article.seoTitle,
      description: article.description,
      path: article.slug,
      type: article.landing ? "website" : "article",
    });
  // Bundled covers do not have a verified public absolute URL until deployment.
  // Do not advertise a guessed asset URL to social crawlers.
  return {
    ...head,
    meta: head.meta.filter((entry) => entry["property"] !== "og:image" && entry["name"] !== "twitter:image"),
    scripts,
  };
}
