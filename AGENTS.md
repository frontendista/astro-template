# AGENTS.md

- Use pnpm only. Use exact versions. Do not install a package version that is less than 1 day old (policy: `pnpm-workspace.yaml`).
- After each change, run `pnpm format`, then `pnpm check` (format, lint, types, knip). All must pass with no warnings.
- Fix the cause of an error. Do not suppress it (`oxlint-disable`, `@ts-ignore`, `@ts-expect-error`, `any`). Do not change `oxlint.config.ts`, `oxfmt.config.ts`, `tsconfig.json`, or `knip.jsonc` to make a check pass. The shared rules are in `@frontendista/config`.
- Type-aware lint rules do not run in `.astro` files. Put logic in `.ts` files.
- Style with StyleX. Call `stylex.create` only in `.ts` or `.tsx` files: the StyleX plugin does not compile `.astro` files. In `.astro` files, use `stylex.attrs(styles.x)`.
- Use the color roles of `@frontendista/design-system/tokens.stylex` (`colors.x`). Do not hard-code colors or import the palette. Its `DESIGN.md` tells which role to use. Style links with `link.base` (`src/styles/link.styles.ts`).
- The supported browsers are `browserslist` in `package.json` (StyleX reads it, and `astro.config.ts` gives it to Vite). Do not add CSS polyfills or fallbacks for older browsers.
- Keep TypeScript 6: `astro check` does not support TypeScript 7.
- Before you finish a task that changes behavior, run `pnpm test:e2e`. Do not run `pnpm test:e2e:ui`.
- Write E2E tests of user flows in `e2e/features/<feature>/`. Do not put the tests of the project in `e2e/template/`.
- In E2E tests, find elements by role, label, or text, and use web-first assertions. Do not use `page.waitForTimeout`.
- Call `expectNoAxeViolations(page)` from `#e2e/axe` after each new page or UI state. Fix each violation. Do not disable axe rules without approval from the user.
- Test each new page in a locale with a prefix (`cs`) and in a right-to-left locale (`he`).
- Start the dev server with `astro dev --background` (`astro dev stop|status|logs`).
- Astro documentation: https://docs.astro.build
