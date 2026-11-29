import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyRouteMetadata,
  buildSitemapXml,
  faqNoscriptHtml,
} from "../scripts/prerender-html.js";
import {
  canonicalUrl,
  INDEXABLE_SEO_PAGES,
  SEO_OG_IMAGE,
  SEO_ORIGIN,
  SEO_PAGES,
} from "../src/lib/seo.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

const FIXTURE = `<!doctype html>
<html lang="en">
  <head>
    <meta name="description" content="homepage description" />
    <link rel="canonical" href="https://zentimeproductivity.vercel.app/" />
    <meta property="og:url" content="https://zentimeproductivity.vercel.app/" />
    <meta property="og:title" content="homepage title" />
    <meta property="og:description" content="homepage description" />
    <meta property="og:image" content="https://zentimeproductivity.vercel.app/zentime-logo.png" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="homepage title" />
    <meta name="twitter:description" content="homepage description" />
    <meta name="twitter:image" content="https://zentimeproductivity.vercel.app/zentime-logo.png" />
    <title>homepage title</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

function allMatches(html, re) {
  return [...html.matchAll(re)];
}

function attrContent(html, attr, name) {
  const re = new RegExp(`<meta\\s[^>]*${attr}=["']${name}["'][^>]*>`, "gi");
  return allMatches(html, re).map((match) => {
    const content = match[0].match(/content="([^"]*)"/);
    return content ? content[1] : null;
  });
}

function canonicalHrefs(html) {
  return allMatches(html, /<link\s[^>]*rel=["']canonical["'][^>]*>/gi).map((match) => {
    const href = match[0].match(/href="([^"]*)"/);
    return href ? href[1] : null;
  });
}

function titles(html) {
  return allMatches(html, /<title>([^<]*)<\/title>/gi).map((match) => match[1]);
}

function assertSingleMeta(html, page) {
  const canonical = canonicalUrl(page.path);
  const pageTitles = titles(html);
  assert.equal(pageTitles.length, 1, `${page.path} must have exactly one title`);
  assert.equal(pageTitles[0], page.title);

  const descriptions = attrContent(html, "name", "description");
  assert.equal(descriptions.length, 1, `${page.path} must have exactly one description`);
  assert.equal(descriptions[0], page.description);

  const canonicals = canonicalHrefs(html);
  assert.equal(canonicals.length, 1, `${page.path} must have exactly one canonical`);
  assert.equal(canonicals[0], canonical);

  assert.deepEqual(attrContent(html, "property", "og:title"), [page.title]);
  assert.deepEqual(attrContent(html, "property", "og:description"), [page.description]);
  assert.deepEqual(attrContent(html, "property", "og:url"), [canonical]);
  assert.deepEqual(attrContent(html, "property", "og:image"), [SEO_OG_IMAGE]);
  assert.deepEqual(attrContent(html, "name", "twitter:card"), ["summary"]);
  assert.deepEqual(attrContent(html, "name", "twitter:title"), [page.title]);
  assert.deepEqual(attrContent(html, "name", "twitter:description"), [page.description]);

  const robots = attrContent(html, "name", "robots");
  if (page.robots) {
    assert.equal(robots.length, 1);
    assert.equal(robots[0], page.robots);
  } else {
    assert.equal(robots.length, 0, `${page.path} must not set a robots meta tag`);
  }
}

describe("route metadata (local HTML transform)", () => {
  for (const page of SEO_PAGES) {
    it(`${page.path} receives unique title, description, canonical and Open Graph tags`, () => {
      assertSingleMeta(applyRouteMetadata(FIXTURE, page), page);
    });
  }

  it("injects crawlable FAQ questions only on /faq", () => {
    const faqHtml = applyRouteMetadata(FIXTURE, SEO_PAGES.find((page) => page.path === "/faq"));
    assert.match(faqHtml, /<noscript id="faq-crawl">/);
    assert.match(faqHtml, /What is ZenTime\?/);
    assert.match(faqNoscriptHtml(), /How does scheduling work\?/);

    const homeHtml = applyRouteMetadata(FIXTURE, SEO_PAGES.find((page) => page.path === "/"));
    assert.doesNotMatch(homeHtml, /<noscript id="faq-crawl">/);
  });
});

describe("vercel routing (local config — production headers need a live deploy)", () => {
  const vercel = JSON.parse(readFileSync(path.join(ROOT, "vercel.json"), "utf8"));

  it("rewrites each public route to its own HTML file", () => {
    const map = Object.fromEntries(vercel.rewrites.map((rule) => [rule.source, rule.destination]));
    assert.equal(map["/"], "/index.html");
    assert.equal(map["/features"], "/features.html");
    assert.equal(map["/download"], "/download.html");
    assert.equal(map["/faq"], "/faq.html");
    assert.equal(map["/privacy"], "/privacy.html");
    assert.equal(map["/terms"], "/terms.html");
    assert.equal(vercel.rewrites.length, 6);
  });

  it("does not rewrite unknown URLs to a successful 200", () => {
    const catchAll = vercel.rewrites.some((rule) =>
      ["/(.*)", "/**", "/*"].includes(rule.source)
    );
    assert.equal(catchAll, false);
  });

  it("sends noindex headers for placeholder legal pages", () => {
    const sources = vercel.headers.map((rule) => rule.source);
    assert.deepEqual(
      new Set(sources),
      new Set(["/privacy", "/privacy.html", "/terms", "/terms.html"])
    );
    for (const rule of vercel.headers) {
      assert.equal(rule.headers[0].key, "X-Robots-Tag");
      assert.equal(rule.headers[0].value, "noindex, follow");
    }
  });
});

describe("marketing robots.txt (local public file)", () => {
  const robots = readFileSync(path.join(ROOT, "public/robots.txt"), "utf8");

  it("allows crawling and points at the canonical sitemap", () => {
    assert.match(robots, /^User-agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.equal(
      robots.match(/^Sitemap:\s+(\S+)/m)[1],
      `${SEO_ORIGIN}/sitemap.xml`
    );
  });
});

describe("sitemap contents (generated XML)", () => {
  it("lists only indexable HTTPS marketing URLs", () => {
    const xml = buildSitemapXml();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    assert.deepEqual(
      locs,
      INDEXABLE_SEO_PAGES.map((page) => canonicalUrl(page.path))
    );
    assert.equal(locs.every((loc) => loc.startsWith("https://zentimeproductivity.vercel.app")), true);
    assert.equal(xml.includes("/privacy"), false);
    assert.equal(xml.includes("/terms"), false);
    assert.equal(xml.includes("firebaseapp.com"), false);
    assert.equal(xml.includes("/login"), false);
    assert.equal(xml.includes("/tasks"), false);
  });
});

describe("production build HTML (requires dist/ from vite build)", () => {
  const distReady = existsSync(path.join(DIST, "index.html")) && existsSync(path.join(DIST, "features.html"));

  if (!distReady) {
    it("skips until dist exists — run npm run build, then npm test", { skip: true }, () => {});
    return;
  }

  for (const page of SEO_PAGES) {
    it(`${page.file} ships the correct initial metadata`, () => {
      const html = readFileSync(path.join(DIST, page.file), "utf8");
      assertSingleMeta(html, page);
      assert.match(html, /<div id="root"><\/div>/);
      assert.match(html, /google-site-verification/);
    });
  }

  it("keeps FAQ Q&A in the prerendered HTML", () => {
    const html = readFileSync(path.join(DIST, "faq.html"), "utf8");
    assert.match(html, /<noscript id="faq-crawl">/);
    assert.match(html, /Is ZenTime free\?/);
  });

  it("writes a sitemap without noindex legal URLs", () => {
    const xml = readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
    assert.match(xml, /<loc>https:\/\/zentimeproductivity\.vercel\.app\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/zentimeproductivity\.vercel\.app\/features<\/loc>/);
    assert.equal(xml.includes("/privacy"), false);
    assert.equal(xml.includes("/terms"), false);
  });
});
