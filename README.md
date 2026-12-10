# astro-template

A static, multilingual Astro site: Solid islands, StyleX with the CSS reset and color tokens of `@frontendista/design-system`, Paraglide i18n, and Vercel hosting.

## Setup

1. `mise install` (Node.js, pnpm, mkcert)
2. `mkcert -install` (one time, so that browsers trust the local certificate)
3. `pnpm install`
4. `pnpm exec playwright install chromium` (for the E2E tests and `pnpm generate-icons`)
5. `pnpm dev`, then open https://example.localhost

CI (`.github/workflows/ci.yml`) runs `pnpm check` and `pnpm test:e2e` on each pull request and on each push to `main`.

## New project

- Set `defaultOrigin` in `src/config/origin.ts`.
- If the page background is not `colors.background`, set the same dark and light colors in `themeColor` (`src/config/site.ts`).
- Set the locales in `project.inlang/settings.json`, `src/config/i18n.ts`, and `src/locales/`.
- Replace `public/icon.svg`, then run `pnpm generate-icons` (needs `pnpm exec playwright install chromium`).

## E2E tests

`pnpm test:e2e` builds the site to `.dist/e2e/` and tests it with Playwright on `http://localhost:4322`, on a desktop and on a phone (Chromium). The server sends the headers of `vercel.json`. It does not need the HTTPS certificate, so the tests also run while `pnpm dev` or `pnpm preview` is open.

- `e2e/template/`: the tests of the template.
- `e2e/features/<feature>/`: the tests of the project.
- `pnpm test:e2e:ui`: run and debug single tests.
