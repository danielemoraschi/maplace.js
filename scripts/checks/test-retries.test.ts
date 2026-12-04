import { afterEach, describe, expect, it, vi } from "vitest";

/** Each project's `include` and `retry`, by name, as `vitest.config.ts` gives them with `CI` at `ci`. */
async function projectsWithCi(ci: string) {
  vi.stubEnv("CI", ci);
  vi.resetModules();
  const { default: config } = await import("../../vitest.config.ts");
  const projects = (config.test?.projects ?? []) as {
    test?: { name?: string; include?: string[]; retry?: unknown };
  }[];
  return new Map(projects.map(({ test }) => [test?.name, test]));
}

describe("the test projects' retries (T36)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("retries the site's tests once in CI, and no other project's", async () => {
    const projects = await projectsWithCi("true");
    expect([...projects.keys()]).toEqual(["node", "site", "browser"]);
    expect(projects.get("site")?.retry).toBe(1);
    expect(projects.get("node")?.retry).toBeUndefined();
    expect(projects.get("browser")?.retry).toBeUndefined();
  });

  it("retries nothing outside CI", async () => {
    expect((await projectsWithCi("")).get("site")?.retry).toBe(0);
  });

  it("runs every site test file in the site project, none in node", async () => {
    const projects = await projectsWithCi("");
    const underSiteTests = (glob: string) => glob.startsWith("apps/site/test/");
    const siteGlobs = projects.get("site")?.include ?? [];
    expect(siteGlobs.length).toBeGreaterThan(0);
    expect(siteGlobs.every(underSiteTests)).toBe(true);
    expect(projects.get("node")?.include?.some(underSiteTests)).toBe(false);
  });
});
