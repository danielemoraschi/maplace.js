import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { packageManifest, readRootFile } from "../../../scripts/build/package.ts";
import { CHANGELOG_FILE, listLines } from "../../../scripts/docs/changelog-lines.ts";
import { captures, section } from "../../../scripts/docs/markdown.ts";
import { PACKAGE_NAME } from "../../../scripts/release/published-package.ts";
import { findExamplePage } from "../src/examples/example-sections.ts";
import { AGENT_LINKS, LLMS_TXT_ROUTE, skillInstallCommand } from "../src/site/agent-links.ts";
import { AGENT_SKILL_PATH } from "../src/site/agent-skill-paths.ts";
import { AGENTS_PAGE, BUILDER_PAGE, PRIVACY_PAGE } from "../src/site/footer-pages.ts";
import {
  MARKDOWN_ROUTES,
  markdownAddress,
  markdownAddressAt,
} from "../src/site/markdown-routes.ts";
import { REPO_DOCS } from "../src/site/repo-docs.ts";
import { SITE_ROUTES } from "../src/site/site-routes.ts";
import { headersFor, linkFor, linkRules, MAX_HEADER_RULES, rulePatterns } from "./header-rules.ts";
import {
  opened,
  PUBLIC_SITE,
  siteBuiltBeforeTests,
  visitEach,
  visitingPages,
} from "./site-session.ts";
import { DESKTOP } from "./visitor.ts";

const NOT_FOUND_PAGE = "/404.html";

const site = siteBuiltBeforeTests();

const served = (path: string) => fetch(new URL(path, site.url));

const open = (route: string) => opened(site, route, DESKTOP);

/** The file's directives, each line a name and its value. */
function robotsDirectives(text: string): { name: string; value: string }[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.startsWith("#"))
    .map((line) => {
      const colon = line.indexOf(": ");
      return { name: line.slice(0, colon), value: line.slice(colon + 2) };
    });
}

describe("a page's Markdown", () => {
  it("is served for every page with Markdown", async () => {
    for (const route of MARKDOWN_ROUTES) {
      const response = await served(markdownAddress(route));
      expect(response.status, route).toBe(200);
      expect(response.headers.get("content-type"), route).toMatch(/text\/markdown/);
      expect((await response.text()).startsWith("# "), route).toBe(true);
    }
  }, 60_000);

  it("has no README-only block in Getting started's twin", async () => {
    const markdown = await (await served("/getting-started/index.md")).text();
    for (const repoOnly of ["readme-only", "shields.io", "<img", "Status and support"]) {
      expect(markdown).not.toContain(repoOnly);
    }
  });

  it("has Getting started's pinned scripts", async () => {
    const markdown = await (await served("/getting-started/index.md")).text();
    const gettingStarted = REPO_DOCS.find(({ id }) => id === "getting-started");
    expect(markdown.startsWith(`# ${gettingStarted?.title}\n`)).toBe(true);
    expect(markdown).toContain(`/${PACKAGE_NAME}@${packageManifest().version}`);
  });

  it("has every line of the changelog", async () => {
    const markdown = await (await served("/changelog/index.md")).text();
    expect(markdown.match(/<time /g)).toHaveLength(listLines(readRootFile(CHANGELOG_FILE)).length);
  });

  it("has an example's guide and code", async () => {
    const markdown = await (await served("/examples/lists/custom-list/index.md")).text();
    expect(markdown.startsWith(`# ${findExamplePage("custom-list")?.section.title}\n`)).toBe(true);
    expect(markdown).toContain("defineListView");
    expect(markdown).toContain("examples/custom-list/maplibre/");
  });

  it("has a hub's examples and reference", async () => {
    const markdown = await (await served("/examples/lists/index.md")).text();
    expect(markdown).toContain("(/examples/lists/custom-list/)");
    expect(markdown).toContain("\n## Reference\n");
  });
});

describe("llms.txt", () => {
  it("names every route and only those", async () => {
    const response = await served(LLMS_TXT_ROUTE);
    expect(response.headers.get("content-type")).toMatch(/text\/plain/);
    const text = await response.text();
    const pages = captures(section(text, "## Pages", LLMS_TXT_ROUTE), /\]\(([^)]+)\)/g);
    expect(pages.map((link) => new URL(link).pathname)).toEqual(
      SITE_ROUTES.map((route) => markdownAddressAt(route) ?? route),
    );
    for (const { href } of AGENT_LINKS.filter(({ href }) => href !== LLMS_TXT_ROUTE)) {
      expect(text, href).toContain(`${href})`);
    }
  });
});

describe("robots.txt", () => {
  it("parses and gives the content signal", async () => {
    const response = await served("/robots.txt");
    expect(response.status).toBe(200);
    const directives = robotsDirectives(await response.text());
    for (const { name, value } of directives) {
      expect(name, value).toMatch(/^[A-Za-z-]+$/);
      expect(value, name).not.toBe("");
    }
    expect(directives[0]).toEqual({ name: "User-agent", value: "*" });
    expect(directives).toContainEqual({
      name: "Content-Signal",
      value: "search=yes, ai-input=yes, ai-train=yes",
    });
    expect(directives).toContainEqual({ name: "Allow", value: "/" });
  });
});

describe("_headers", () => {
  const text = () => readFileSync(join(site.dir, "_headers"), "utf8");

  it("names every route's Markdown in a Link rule", () => {
    const links = linkRules(text());
    for (const route of MARKDOWN_ROUTES)
      expect(linkFor(links, route, "alternate"), route).toBe(markdownAddress(route));
  });

  it("has only pages' Links to their Markdown, each rule matching a page with Markdown", () => {
    for (const { pattern, rel, match } of linkRules(text())) {
      expect(rel, pattern).toBe("alternate");
      expect(
        MARKDOWN_ROUTES.filter((route) => match(route)),
        pattern,
      ).not.toEqual([]);
    }
  });

  it("gives a page without Markdown no Link rule", () => {
    const links = linkRules(text());
    const withoutMarkdown = SITE_ROUTES.filter((route) => !MARKDOWN_ROUTES.includes(route));
    for (const route of withoutMarkdown)
      expect(
        links.filter(({ match }) => match(route)),
        route,
      ).toEqual([]);
  });

  // A canonical in a header kept no twin out of DuckDuckGo (Bing reads one only in HTML's head).
  it("keeps every Markdown file out of search, and every page in it, by header", () => {
    const file = text();
    for (const path of [...MARKDOWN_ROUTES.map(markdownAddress), AGENT_SKILL_PATH]) {
      const headers = headersFor(file, path);
      expect(headers["x-robots-tag"], path).toBe("noindex");
      expect(headers.link ?? "", path).not.toMatch(/rel="canonical"/);
    }
    for (const route of SITE_ROUTES)
      expect(headersFor(file, route)["x-robots-tag"], route).toBeUndefined();
  });

  it("holds 99 rules or fewer, leaving CI's preview its own under Cloudflare's limit", () => {
    // `ci.yml` adds a `/*` rule (noindex) to the preview's copy.
    expect(rulePatterns(text()).length).toBeLessThan(MAX_HEADER_RULES);
  });
});

describe("a page's head and its link", () => {
  it(
    "names its twin on a page with Markdown, in its head and on the page",
    async () => {
      const { page, context } = await site.visitor();
      await visitEach(page, site.url, MARKDOWN_ROUTES, async (route) => {
        const alternate = page.locator('link[rel="alternate"][type="text/markdown"]');
        expect(await alternate.getAttribute("href"), route).toBe(markdownAddress(route));
        const shown = page.locator('main a[type="text/markdown"]:visible');
        expect(await shown.count(), route).toBe(1);
        expect(await shown.textContent(), route).toBe("Markdown");
        expect(await shown.getAttribute("href"), route).toBe(markdownAddress(route));
      });
      await context.close();
    },
    visitingPages(MARKDOWN_ROUTES.length),
  );

  it("names none on a page without Markdown", async () => {
    for (const route of [BUILDER_PAGE.route, PRIVACY_PAGE.route, AGENTS_PAGE.route]) {
      const { page, context } = await open(route);
      expect(await page.locator('link[type="text/markdown"]').count(), route).toBe(0);
      expect(await page.locator('main a[type="text/markdown"]').count(), route).toBe(0);
      await context.close();
    }
  });

  it("names llms.txt on every page, the not-found page too", async () => {
    for (const route of [...SITE_ROUTES, NOT_FOUND_PAGE]) {
      const html = await (await served(route)).text();
      expect(html, route).toContain(`<link rel="describedby" href="${LLMS_TXT_ROUTE}"`);
    }
  });

  it("names no Markdown on the not-found page", async () => {
    const html = await (await served(NOT_FOUND_PAGE)).text();
    expect(html).not.toContain('rel="alternate"');
  });

  it("carries a hub's Markdown link on its page, reached from the home page's index", async () => {
    const { page, context } = await open("/");
    await page.locator("section#examples h3 a", { hasText: "Lists and menus" }).click();
    await page.waitForURL(new URL("/examples/lists/", site.url).href);
    const shown = page.locator('main a[type="text/markdown"]:visible');
    await shown.first().waitFor();
    expect(await shown.count()).toBe(1);
    expect(await shown.getAttribute("href")).toBe("/examples/lists/index.md");
    await context.close();
  });
});

describe("the AI agents page", () => {
  it("links each agent link, says what is in Markdown and how to install the skill", async () => {
    const { page, context } = await open(AGENTS_PAGE.route);
    const main = page.locator("main");
    for (const { href, what } of AGENT_LINKS) {
      expect(await main.locator(`a[href="${href}"]`).count(), href).toBe(1);
      expect(await main.textContent(), href).toContain(what);
    }
    expect(await main.locator('a[href="/setup/index.md"]').count()).toBe(1);
    const install = await main.locator("code#skill-install").textContent();
    expect(install).toBe(skillInstallCommand(new URL(PUBLIC_SITE)));
    await context.close();
  });
});
