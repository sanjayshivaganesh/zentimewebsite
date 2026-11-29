import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { MARKETING_SITE_URL } from "@/lib/links";
import {
  canonicalUrl,
  getSeoPage,
  NOT_FOUND_SEO,
  SEO_OG_IMAGE,
  SEO_TWITTER_CARD,
} from "@/lib/seo";

function upsertMeta(selector, attributes) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function setRobots(content) {
  const existing = document.head.querySelector('meta[name="robots"]');
  if (!content) {
    existing?.remove();
    return;
  }
  upsertMeta('meta[name="robots"]', { name: "robots", content });
}

export default function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = getSeoPage(pathname);
    const meta = page || NOT_FOUND_SEO;
    const canonical = page ? canonicalUrl(page.path) : null;

    document.title = meta.title;

    upsertMeta('meta[name="description"]', {
      name: "description",
      content: meta.description,
    });

    setCanonical(canonical);
    setRobots(meta.robots);

    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonical || `${MARKETING_SITE_URL}${pathname}`,
    });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: meta.title });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: meta.description,
    });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: SEO_OG_IMAGE });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: SEO_TWITTER_CARD });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: meta.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: meta.description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: SEO_OG_IMAGE });
  }, [pathname]);

  return null;
}
