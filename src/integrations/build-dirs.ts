import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";

interface BuildDirsOptions {
	/** `outputDirectory` in vercel.json: the folder that Vercel deploys. */
	vercelOutputDirectory: string;
}

/** The folder of the build files in the folder of a command (`outDir`). */
const outputDir = "output";

/**
 * The folder of `pnpm build` and `pnpm preview` (`.dist/prod`), from
 * `outputDirectory` in vercel.json (`<dir>/output`). So Vercel always deploys
 * the folder that the build writes.
 */
function getProdDir(vercelOutputDirectory: string) {
	const suffix = `/${outputDir}`;
	if (!vercelOutputDirectory.endsWith(suffix)) {
		throw new Error(
			`\`outputDirectory\` in vercel.json must end with "${suffix}", the folder of the build files. It is "${vercelOutputDirectory}".`,
		);
	}
	return vercelOutputDirectory.slice(0, -suffix.length);
}

/**
 * The folder of each command in `.dist/`. Each command has its own folder, so
 * commands can run at the same time, and they do not change the files of other
 * commands.
 *
 * - `<dir>/output`: the build files (`outDir`). Vercel deploys the folder of
 *   `pnpm build`, and `astro preview` serves it.
 * - `<dir>/cache`: the cache of Astro (`cacheDir`), for example the
 *   incremental build.
 * - `<dir>/vite`: the cache of Vite (`vite.cacheDir`), for example the
 *   optimized dependencies of the dev server.
 *
 * `APP_BUILD_DIR` sets another folder (the E2E tests use `.dist/e2e`, see
 * playwright.config.ts). Do not set it on Vercel.
 */
function getAppDir(command: "dev" | "build" | "preview" | "sync", vercelOutputDirectory: string) {
	const buildDir = process.env["APP_BUILD_DIR"];
	if (buildDir) {
		return buildDir;
	}
	return command === "build" || command === "preview"
		? getProdDir(vercelOutputDirectory)
		: ".dist/dev";
}

/**
 * Sets the build and cache folders of each command (see `getAppDir`).
 *
 * After the build, it removes `.vite/` from the build files. `@astrojs/solid-js`
 * turns on the Vite manifest of the client build, and Astro does not remove it.
 * Vercel would deploy it, and it shows the dependency paths.
 */
export function buildDirs({ vercelOutputDirectory }: BuildDirsOptions): AstroIntegration {
	return {
		name: "build-dirs",
		hooks: {
			"astro:build:done": async ({ dir }) => {
				await rm(new URL(".vite/", dir), {
					recursive: true,
					force: true,
				});
			},
			"astro:config:setup": ({ command, config, updateConfig }) => {
				const appDir = new URL(`${getAppDir(command, vercelOutputDirectory)}/`, config.root);
				updateConfig({
					outDir: new URL(`${outputDir}/`, appDir),
					cacheDir: new URL("cache/", appDir),
					vite: { cacheDir: fileURLToPath(new URL("vite/", appDir)) },
				});
			},
		},
	};
}
