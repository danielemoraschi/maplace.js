import { playwright } from "@vitest/browser-playwright";
import { defaultClientConditions } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import { MAPS_TEST_PORT } from "./packages/maplace/src/google/testing/maps-origin.ts";
import { MOUSE_COMMANDS } from "./packages/maplace/src/testing/mouse-commands.ts";
import { freshGlobs } from "./scripts/checks/fresh-globs.ts";

// What only a real browser shows: layout, scrolling, focus, trusted input, the accessibility tree.
const BROWSER_TESTS = "packages/maplace/src/**/*.browser.test.{ts,tsx}";

/** What the projects run in node share. */
const NODE_PROJECT_OPTIONS = {
  // CSS read as text (`?raw`) is the file's text, as in Vite: Vitest blanks every CSS file it isn't
  // told to process, `?raw` too.
  css: { include: [/\.css\?raw$/] },
  // happy-dom 21 loads no frame's page unless told to, so a blank frame has no document: the
  // tests' frames are blank ones of their own (packages/maplace/src/testing/iframes.ts), as a page
  // rendering into a frame makes.
  environmentOptions: { happyDOM: { settings: { enableIframePageLoading: true } } },
};

export default defineConfig({
  plugins: [freshGlobs()],
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "lcovonly", "json-summary"],
      include: ["packages/maplace/src/**", "scripts/**", "apps/site/src/**"],
      // Tests and type tests; Sonar leaves them out through sonar.exclusions.
      // Every other entry is also in sonar.coverage.exclusions (coverage-exclusions.test.ts).
      exclude: [
        "**/__typetests__/**",
        "**/*.test.{ts,tsx}",
        "packages/maplace/src/testing/**",
        "packages/maplace/src/google/testing/**",
        "packages/maplace/src/react/testing/**",
        // The command-line entry points: their logic is in the folders below, tested there.
        "scripts/*.ts",
        "scripts/checks/consumer/**",
        // Run in a child process, through server-components.ts, where coverage can't follow.
        "scripts/checks/rsc-app/**",
        "scripts/checks/server-components-build.ts",
        // The example pictures' capture (W65): run by hand, in a browser, on OpenFreeMap's live tiles.
        "scripts/example-shots/scene.ts",
        "scripts/example-shots/plans.ts",
        // The site's pages, content config and page script arrange what its tested modules do.
        "apps/site/src/**/*.astro",
        "apps/site/src/content.config.ts",
        "apps/site/src/scripts/site.ts",
      ],
    },
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          include: [
            "scripts/**/*.test.ts",
            "packages/maplace/src/**/*.test.{ts,tsx}",
            "apps/site/src/**/*.test.ts",
          ],
          exclude: [...configDefaults.exclude, BROWSER_TESTS],
          ...NODE_PROJECT_OPTIONS,
        },
      },
      {
        extends: true,
        test: {
          name: "site",
          include: ["apps/site/test/**/*.test.ts"],
          ...NODE_PROJECT_OPTIONS,
          // The site's tests reach a built site, Chromium and Google: on a busy runner one can time
          // out. Once in CI, where a flake turns main's badge red; never locally, where it shows.
          retry: process.env.CI ? 1 : 0,
        },
      },
      {
        extends: true,
        // The examples import `@maplacejs/maplace` by name, as readers do: resolved to the source,
        // as in tsconfig.
        resolve: { conditions: ["maplace:source", ...defaultClientConditions] },
        // React pre-bundled from the start: a dependency Vite finds mid-run is optimized and
        // reloaded, and a component holding the old copy breaks the hooks of the new.
        // maplibre-gl finds its worker beside its own module: pre-bundled, it would look for it in
        // Vite's cache, where the worker isn't.
        optimizeDeps: {
          include: ["react", "react/jsx-dev-runtime", "react-dom", "react-dom/client"],
          exclude: ["maplibre-gl"],
        },
        test: {
          name: "browser",
          include: [BROWSER_TESTS],
          setupFiles: ["packages/maplace/src/testing/parked-pointer.ts"],
          // Real maps wait on Google's tiles, seconds on a busy runner: a test may poll a few
          // times for TILES_TIMEOUT_MS (15 s) and still fail with its own message.
          testTimeout: 60_000,
          // The origin the Maps tests' key allows. Not strict: runs without a key may use another
          // port when it's taken, and with a key a moved origin fails the origin check.
          api: { port: MAPS_TEST_PORT },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            commands: MOUSE_COMMANDS,
            instances: [{ browser: "chromium", viewport: { width: 1024, height: 768 } }],
          },
        },
      },
    ],
  },
});
