import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";

interface VercelHeaderRule {
	source: string;
	headers: { key: string; value: string }[];
}

interface LocalServerOptions {
	origin: string;
	headerRules: VercelHeaderRule[];
}

/**
 * The `/(.*)` headers of `vercel.json`. `dev` omits the CSP because its output
 * differs from the build. `preview` sends it, so use it to find CSP errors.
 *
 * Do not add `Strict-Transport-Security` to `vercel.json`: Vercel sends its own
 * on all responses, also on redirects where `vercel.json` headers do not apply.
 */
function getSecurityHeaders(rules: VercelHeaderRule[], command: "dev" | "preview") {
	const rule = rules.find(({ source }) => source === "/(.*)");
	if (!rule) {
		throw new Error("vercel.json has no `headers` rule with the source `/(.*)`.");
	}
	const headers: Record<string, string> = {};
	for (const { key, value } of rule.headers) {
		if (key !== "Content-Security-Policy" || command === "preview") {
			headers[key] = value;
		}
	}
	return headers;
}

/** An mkcert certificate for `host` and `*.<host>`, in `.certs/` (`<host>+1.pem`, as mkcert names it). */
function getCertificate(root: URL, host: string) {
	const names = [host, `*.${host}`];
	const directory = new URL(".certs/", root);
	const cert = fileURLToPath(new URL(`${host}+1.pem`, directory));
	const key = fileURLToPath(new URL(`${host}+1-key.pem`, directory));
	if (!existsSync(cert) || !existsSync(key)) {
		mkdirSync(directory, { recursive: true });
		try {
			execFileSync("mkcert", ["-cert-file", cert, "-key-file", key, ...names], {
				stdio: "inherit",
			});
		} catch (error) {
			throw new Error(
				`Cannot create the HTTPS certificate for ${host}. Install mkcert (\`mise install\`), then run \`mkcert -install\` one time.`,
				{ cause: error },
			);
		}
	}
	return {
		cert: readFileSync(cert),
		key: readFileSync(key),
	};
}

/**
 * The port of the E2E test server (`E2E_PORT`, see playwright.config.ts), or
 * `undefined` outside the E2E tests.
 */
function getE2ePort() {
	const value = process.env["E2E_PORT"];
	if (value === undefined) {
		return undefined;
	}
	const port = Number(value);
	if (!Number.isInteger(port) || port <= 0) {
		throw new Error(`E2E_PORT must be a port number, not "${value}".`);
	}
	return port;
}

/**
 * Serves `astro dev` and `astro preview` at `origin` on port 443, with the
 * `vercel.json` headers. `host: true` because macOS allows port 443 for a user
 * process only on all interfaces.
 *
 * When `E2E_PORT` is set, the server uses HTTP on `localhost:<E2E_PORT>`, with
 * the same headers. The E2E tests then need no certificate (mkcert), and they
 * run while `pnpm dev` or `pnpm preview` is open.
 */
export function localServer({ origin, headerRules }: LocalServerOptions): AstroIntegration {
	const host = new URL(origin).hostname;
	return {
		name: "local-server",
		hooks: {
			"astro:config:setup": ({ command, config, updateConfig }) => {
				if (command !== "dev" && command !== "preview") {
					return;
				}
				const headers = getSecurityHeaders(headerRules, command);
				const e2ePort = getE2ePort();
				if (e2ePort !== undefined) {
					updateConfig({
						server: {
							host: "localhost",
							port: e2ePort,
							headers,
						},
					});
					return;
				}
				const https = getCertificate(config.root, host);
				updateConfig({
					server: {
						host: true,
						port: 443,
						headers,
					},
					vite: {
						server: { https },
						preview: { https },
					},
				});
			},
		},
	};
}
