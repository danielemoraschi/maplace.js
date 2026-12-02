import { readFileSync } from "node:fs";

/** A `Link` header of a `_headers` rule: the paths the rule matches, the header's rel and target. */
export interface LinkRule {
  readonly pattern: string;
  readonly rel: string;
  readonly target: string;
  /** What `path` matching `pattern` fills its `:name` placeholders with, or `undefined` if it doesn't match. */
  readonly match: (path: string) => Record<string, string> | undefined;
}

/** Cloudflare's limit on a `_headers` file's rules (developers.cloudflare.com/workers/static-assets/headers). */
export const MAX_HEADER_RULES = 100;

const LINK = /^<([^>]+)>; rel="([^"]+)"/;
const PLACEHOLDER = /:([A-Za-z]\w*)/g;

/** The paths of the `_headers` file `text`'s rules, comments and blank lines left out. */
export function rulePatterns(text: string): string[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.startsWith("#") && !line.startsWith(" "));
}

/** A header line of a `_headers` file, under the rule's path it follows. */
interface HeaderLine {
  readonly pattern: string;
  readonly name: string;
  readonly value: string;
}

/** Every header line of the `_headers` file `text`, comments and blank lines left out. */
function headerLines(text: string): HeaderLine[] {
  const lines: HeaderLine[] = [];
  let pattern = "";
  for (const line of text.split("\n")) {
    if (line.startsWith("#") || line.trim() === "") continue;
    if (line.startsWith(" ")) {
      const colon = line.indexOf(":");
      lines.push({
        pattern,
        name: line.slice(0, colon).trim(),
        value: line.slice(colon + 1).trim(),
      });
    } else pattern = line.trim();
  }
  return lines;
}

/**
 * The headers the rules written with `pattern` in the `_headers` file `text` set, by name, with the
 * preview's appended `/*` rule (`ci.yml`) among the site's: a name set twice keeps its last value
 * here, where the edge would send both joined (`headersFor`).
 */
export function ruleHeaders(text: string, pattern: string): Record<string, string> {
  const lines = headerLines(text).filter((header) => header.pattern === pattern);
  return Object.fromEntries(lines.map(({ name, value }) => [name, value]));
}

/**
 * The headers the `_headers` file `text` gives `path`, by lowercased name (look one up in lower
 * case): every matching rule's, in the file's order, a header two rules set joined with a comma, as
 * Cloudflare joins them.
 */
export function headersFor(text: string, path: string): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const { pattern, name, value } of headerLines(text)) {
    if (matcher(pattern)(path) === undefined) continue;
    const key = name.toLowerCase();
    headers[key] = headers[key] === undefined ? value : `${headers[key]}, ${value}`;
  }
  return headers;
}

/** What the site's `_headers` sets on every response (W81), as the build copies it. */
export const everyResponseHeaders = () =>
  ruleHeaders(readFileSync(new URL("../public/_headers", import.meta.url), "utf8"), "/*");

/** The content security policy every response carries, enforced. */
export function enforcedPolicy(): string {
  const policy = everyResponseHeaders()["Content-Security-Policy"];
  if (policy === undefined) throw new Error("_headers' /* rule enforces no policy");
  return policy;
}

/** Every `Link` header of the `_headers` file `text`, under the rule that sets it. */
export function linkRules(text: string): LinkRule[] {
  return headerLines(text).flatMap(({ pattern, name, value }) => {
    const link = name === "Link" ? LINK.exec(value) : null;
    if (link === null) return [];
    const [, target = "", rel = ""] = link;
    return [{ pattern, rel, target, match: matcher(pattern) }];
  });
}

/**
 * The target of the one `Link` of `rel` the rules give `path`, its placeholders filled. Throws when
 * no rule, or more than one, gives it one.
 */
export function linkFor(links: readonly LinkRule[], path: string, rel: string): string {
  const matched = links.flatMap((link) => {
    const values = link.rel === rel ? link.match(path) : undefined;
    return values === undefined ? [] : [{ link, values }];
  });
  const [only] = matched;
  if (matched.length !== 1 || only === undefined) {
    throw new Error(`${matched.length} rules give ${path} a rel="${rel}" Link, not one`);
  }
  return only.link.target.replace(PLACEHOLDER, (_, name: string) => only.values[name] ?? "");
}

/** A rule's path as Cloudflare reads it: `:name` one segment, its one `*` anything, the rest as written. */
function matcher(pattern: string): LinkRule["match"] {
  const source = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace("*", ".*")
    .replace(PLACEHOLDER, "(?<$1>[^/]+)");
  const expression = new RegExp(`^${source}$`);
  return (path) => {
    const found = expression.exec(path);
    return found === null ? undefined : { ...found.groups };
  };
}
