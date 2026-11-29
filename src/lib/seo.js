import { MARKETING_SITE_URL } from "./links.js";

export const SEO_ORIGIN = MARKETING_SITE_URL;
export const SEO_OG_IMAGE = `${SEO_ORIGIN}/zentime-logo.png`;
export const SEO_TWITTER_CARD = "summary";

export const NOT_FOUND_SEO = {
  path: null,
  title: "Page not found — ZenTime",
  description: "This page does not exist on the ZenTime marketing site.",
  robots: "noindex, nofollow",
  indexable: false,
};

/** Single source of truth for crawlable marketing metadata. */
export const SEO_PAGES = [
  {
    path: "/",
    file: "index.html",
    title: "ZenTime — Plan your tasks, schedule the day, and focus",
    description:
      "ZenTime is an AI-powered productivity system for planning your workload, scheduling tasks around real commitments, and starting focused work from your next block.",
    robots: null,
    indexable: true,
    lastmodFiles: ["src/pages/Home.jsx", "src/pages/landing/Hero.jsx"],
  },
  {
    path: "/features",
    file: "features.html",
    title: "ZenTime features — planning, scheduling and focus",
    description:
      "See how ZenTime plans work, schedules tasks around calendar commitments, and starts focus from the next block. Zen AI talks to the same planner — not a separate chatbot.",
    robots: null,
    indexable: true,
    lastmodFiles: ["src/pages/Features.jsx", "src/lib/featuresData.js"],
  },
  {
    path: "/download",
    file: "download.html",
    title: "Install ZenTime — browser app and PWA",
    description:
      "Open ZenTime in your browser or install it as a Progressive Web App. Native Mac, Windows, iOS and Android apps are not available to download today.",
    robots: null,
    indexable: true,
    lastmodFiles: ["src/pages/Download.jsx"],
  },
  {
    path: "/faq",
    file: "faq.html",
    title: "ZenTime FAQ — planning, Zen AI, calendars and install",
    description:
      "Answers about ZenTime, Zen AI, priority-based scheduling, Google Calendar and Outlook, installing the PWA, privacy, and how this site differs from the app.",
    robots: null,
    indexable: true,
    includeFaqContent: true,
    lastmodFiles: ["src/pages/FAQ.jsx", "src/lib/faqData.js"],
  },
  {
    path: "/privacy",
    file: "privacy.html",
    title: "Privacy Policy — ZenTime",
    description: "How ZenTime collects, uses, and protects your information.",
    robots: "noindex, follow",
    indexable: false,
    lastmodFiles: ["src/pages/Privacy.jsx"],
  },
  {
    path: "/terms",
    file: "terms.html",
    title: "Terms of Service — ZenTime",
    description: "Terms that govern your use of the ZenTime productivity app.",
    robots: "noindex, follow",
    indexable: false,
    lastmodFiles: ["src/pages/Terms.jsx"],
  },
];

export const INDEXABLE_SEO_PAGES = SEO_PAGES.filter((page) => page.indexable);

export function canonicalUrl(path) {
  if (!path) return null;
  return path === "/" ? `${SEO_ORIGIN}/` : `${SEO_ORIGIN}${path}`;
}

export function getSeoPage(pathname) {
  return SEO_PAGES.find((page) => page.path === pathname) ?? null;
}
