import { defineConfig, devices } from "@playwright/test";

/**
 * The port of the test server. It is not the Astro default (4321), so the
 * tests also run while another Astro server is open.
 */
const port = 4322;

/**
 * The folder of the E2E build (`APP_BUILD_DIR`, see `getAppDir` in
 * src/integrations/build-dirs.ts). It is not the folder of `pnpm build`
 * (`.dist/prod`), so a `pnpm build` at the same time cannot change the files of
 * the server that the tests use.
 */
const buildDir = ".dist/e2e";

export default defineConfig({
	testDir: "./e2e",
	testMatch: "**/*.spec.ts",
	// The results of the tests (traces, screenshots, `.last-run.json`) are in the
	// folder of the E2E build, not in the root of the project.
	outputDir: `${buildDir}/test-results`,
	fullyParallel: true,
	// Fail when a test uses `test.only`. Use `pnpm test:e2e:ui` to run one test.
	forbidOnly: true,
	// CI: annotations on the pull request, and an HTML report with the traces.
	reporter: process.env["CI"] ? [["github"], ["dot"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: `http://localhost:${port}`,
		trace: "retain-on-failure",
	},
	// All tests run on a desktop and on a phone (touch, small screen, mobile user
	// agent). Both projects use Chromium, so no other browser is necessary.
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "mobile-chromium",
			use: { ...devices["Pixel 7"] },
		},
	],
	// Test the production build, not the dev server.
	// - `E2E_PORT`: the preview server uses HTTP on this port, with the headers
	//   of vercel.json (see `localServer` in src/integrations/local-server.ts).
	// - `--ignore-lock`: the server starts also while `pnpm preview` is open, and
	//   it stays in the foreground when an AI agent runs the tests (Astro starts
	//   a background server for agents).
	webServer: {
		command: "pnpm build && pnpm preview --ignore-lock",
		env: {
			APP_BUILD_DIR: buildDir,
			E2E_PORT: String(port),
		},
		url: `http://localhost:${port}`,
		timeout: 120_000,
	},
});
