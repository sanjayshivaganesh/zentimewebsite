import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FAQS } from "../src/lib/faqData.js";
import {
  canonicalUrl,
  SEO_OG_IMAGE,
  SEO_PAGES,
  SEO_TWITTER_CARD,
  INDEXABLE_SEO_PAGES,
  SEO_ORIGIN,
} from "../src/lib/seo.js";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "..");

export function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function upsertMeta(html, key, keyValue, content) {
  const tag = `<meta ${key}="${keyValue}" content="${escapeAttr(content)}" />`;
  const re = new RegExp(`<meta\\s[^>]*${key}=["']${keyValue}["'][^>]*>`, "is");
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function upsertLinkRel(html, rel, href) {
  const tag = `<link rel="${rel}" href="${escapeAttr(href)}" />`;
  const re = new RegExp(`<link\\s[^>]*rel=["']${rel}["'][^>]*>`, "is");
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function setRobots(html, robots) {
  if (robots) return upsertMeta(html, "name", "robots", robots);
  return html.replace(/\s*<meta\s[^>]*name=["']robots["'][^>]*>/is, "\n");
}

export function faqNoscriptHtml(faqs = FAQS) {
  const items = faqs
    .map(
      (item) =>
        `    <section>\n      <h2>${escapeHtml(item.q)}</h2>\n      <p>${escapeHtml(item.a)}</p>\n    </section>`
    )
    .join("\n");
  return `<noscript id="faq-crawl">\n  <main>\n    <h1>ZenTime FAQ</h1>\n${items}\n  </main>\n</noscript>`;
}

export function applyRouteMetadata(html, page) {
  const canonical = canonicalUrl(page.path);
  let out = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  out = upsertMeta(out, "name", "description", page.description);
  out = upsertLinkRel(out, "canonical", canonical);
  out = upsertMeta(out, "property", "og:url", canonical);
  out = upsertMeta(out, "property", "og:title", page.title);
  out = upsertMeta(out, "property", "og:description", page.description);
  out = upsertMeta(out, "property", "og:image", SEO_OG_IMAGE);
  out = upsertMeta(out, "name", "twitter:card", SEO_TWITTER_CARD);
  out = upsertMeta(out, "name", "twitter:title", page.title);
  out = upsertMeta(out, "name", "twitter:description", page.description);
  out = upsertMeta(out, "name", "twitter:image", SEO_OG_IMAGE);
  out = setRobots(out, page.robots);

  if (page.includeFaqContent) {
    const noscript = faqNoscriptHtml();
    out = out.replace(/<noscript id="faq-crawl">[\s\S]*?<\/noscript>\s*/i, "");
    out = out.replace("</body>", `    ${noscript}\n  </body>`);
  } else {
    out = out.replace(/\s*<noscript id="faq-crawl">[\s\S]*?<\/noscript>/i, "");
  }

  return out;
}

export function gitLastmod(files, cwd = ROOT) {
  const dates = [];
  for (const file of files || []) {
    try {
      const value = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], {
        cwd,
        encoding: "utf8",
      }).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) dates.push(value);
    } catch {
      // File may be untracked; omit rather than invent a date.
    }
  }
  if (!dates.length) return null;
  return dates.sort().at(-1);
}

export function buildSitemapXml(pages = INDEXABLE_SEO_PAGES, cwd = ROOT) {
  const urls = pages
    .filter((page) => page.indexable)
    .map((page) => {
      const loc = canonicalUrl(page.path);
      const lastmod = gitLastmod(page.lastmodFiles, cwd);
      const lastmodLine = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";
      return `  <url>\n    <loc>${loc}</loc>${lastmodLine}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function prerenderDist(distDir) {
  const indexPath = path.join(distDir, "index.html");
  const template = readFileSync(indexPath, "utf8");
  mkdirSync(distDir, { recursive: true });

  for (const page of SEO_PAGES) {
    const html = applyRouteMetadata(template, page);
    writeFileSync(path.join(distDir, page.file), html);
  }

  writeFileSync(path.join(distDir, "sitemap.xml"), buildSitemapXml(INDEXABLE_SEO_PAGES, ROOT));
}

export function prerenderPlugin() {
  return {
    name: "zentime-prerender-html",
    apply: "build",
    writeBundle() {
      const distDir = path.resolve(ROOT, "dist");
      prerenderDist(distDir);
    },
  };
}
