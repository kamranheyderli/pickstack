# CLAUDE.md

pickstack generates frontend and full-stack projects from a framework and a set of modules. It runs in three places from one generator: the site ([pickstack.online](https://pickstack.online)), the CLI (`create-pickstack` on npm) and an MCP server (`create-pickstack --mcp`). The plan and the support matrix are in `docs/SPEC.md`; user-facing docs are in `README.md`.

## Layout

- `packages/core`: the generator. `frameworks/<id>/adapter.ts` renders each framework, `modules/<category>/<id>.ts` holds the modules, `engine/` resolves, generates, formats and plans `add`, and `versions/known-good.ts` pins every package version.
- `packages/cli`: `create-pickstack`. Prompts and flags (`index.ts`, `args.ts`), the `add` command (`add.ts`) and the MCP server (`mcp.ts`).
- `apps/web`: the configurator (Vite, React, Tailwind) and the prerendered SEO pages in `seo/` (starter templates, comparisons, versions).
- `scripts/`: the smoke runner (`smoke.ts`, combinations in `smoke-combos.ts`), pairwise sets and the weekly version check.

## Commands

```bash
pnpm install
pnpm dev              # the site
pnpm test             # Vitest in every package
pnpm test -u          # update snapshots, only when the change is intended
pnpm typecheck
pnpm lint
pnpm smoke --quick    # installs, builds, lints and tests the curated stacks (slow)
pnpm smoke            # the full pairwise set (very slow; runs nightly in CI)
```

## How to work

- Check the official docs for any integration you're not sure of; don't guess. If the support matrix in `docs/SPEC.md` is wrong, fix it and say why in the commit message.
- Verify what changed, not everything: run the tests for the touched code and smoke only the stacks a change affects. CI runs the full quick smoke on every push.
- Commit messages describe the change in plain words (e.g. "Add Sentry error monitoring for React, Vue, Solid and Preact").

## Architecture rules

- `packages/core` must not depend on the DOM or Node APIs: the same code runs in the browser and the CLI.
- Modules never patch shared files (entry, `vite.config`, `nuxt.config` and so on) as text. They change the `ProjectModel`; the adapter's `render` writes those files whole.
- Package versions live only in `packages/core/src/versions/known-good.ts`.
- Conditional logic is in TypeScript, not in template strings.
- Generated code must be clean and idiomatic: people keep it as their own project.
- Generation is deterministic: the same selection gives the same files, including `pickstack.json`.

## Adding a module

1. Create `packages/core/src/modules/<category>/<id>.ts` implementing `Module`.
2. Fill `frameworks`, `requires` and `conflicts` from the matrix in `docs/SPEC.md`.
3. Register it in `modules/index.ts`, and add its pros and cons in `tradeoffs.ts` (en, az, ru, tr).
4. Add a unit test, a validation test and at least one snapshot.
5. Add a combination that covers it to `scripts/smoke-combos.ts` and smoke that combination.
6. If it moves the app into a folder (like `express` or `turborepo`), make sure `add` refuses it.

## Adding a framework

1. Create `packages/core/src/frameworks/<id>/adapter.ts`.
2. Add its version set to `known-good.ts`.
3. Update the `frameworks` list of the modules that support it.
4. Add minimal and "everything" snapshots and smoke combinations.

## Code style

- TypeScript strict, no `any`.
- Small, plain functions. Side effects only in `packages/cli` and `apps/`.
- Site text lives in `apps/web/src/i18n/{en,az,ru,tr}.json`, never hardcoded in components.

## Releasing the CLI

1. Bump `packages/cli/package.json`, add the release to `CHANGELOG.md`, commit as `chore(cli): release x.y.z with ...` and tag `vx.y.z`.
2. Push; CI must pass. Vercel deploys the site after CI.
3. The maintainer runs `npm publish` in `packages/cli` (2FA).
