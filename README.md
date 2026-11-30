# pickstack

**Pick a framework and tools, watch the files change, and get a ready-to-run, tested frontend project — from the web, the terminal or your AI agent.**

[![CI](https://github.com/kamranheyderli/pickstack/actions/workflows/ci.yml/badge.svg)](https://github.com/kamranheyderli/pickstack/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/create-pickstack?color=7c3aed)](https://www.npmjs.com/package/create-pickstack)
[![npm downloads](https://img.shields.io/npm/dm/create-pickstack?color=0891b2)](https://www.npmjs.com/package/create-pickstack)
[![license](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)
[![website](https://img.shields.io/badge/try_it-pickstack.online-7c3aed)](https://pickstack.online)

[**pickstack.online**](https://pickstack.online) · [npm](https://www.npmjs.com/package/create-pickstack) · [Starter templates](https://pickstack.online/stacks/) · [Comparisons](https://pickstack.online/compare/) · [Versions](https://pickstack.online/versions/)

[![pickstack in action: picking modules on the site, the files changing, and the architecture diagram](.github/assets/demo.gif)](.github/assets/demo.mp4)

<sub>Click the animation for the full video, with the terminal part.</sub>

Every new project starts with the same questions: which UI kit, which state library, how to set up tests, linting and deploy, and do these versions even work together? pickstack answers them in one place. You pick; it writes plain, idiomatic code from each tool's official docs, with versions that were installed, built and tested together.

## Contents

- [Four ways, one project](#four-ways-one-project)
- [Add modules later](#add-modules-later)
- [What you can pick](#what-you-can-pick)
- [What you get](#what-you-get)
- [The website](#the-website)
- [Every combination is built for real](#every-combination-is-built-for-real)
- [For AI agents (MCP)](#for-ai-agents-mcp)
- [CLI reference](#cli-reference)
- [Development](#development)

## Four ways, one project

1. **In the terminal.** Answer a few questions: name, framework, language, then each category. The project is created, `git init` runs and the packages are installed.

   ```bash
   npm create pickstack@latest
   ```

   `pnpm create pickstack`, `yarn create pickstack` and `bun create pickstack` work too.

2. **Pick on the site, copy the command.** Everything you pick on [pickstack.online](https://pickstack.online) becomes one command that creates the same project with no questions:

   ```bash
   npm create pickstack@latest my-app -- --framework react --modules tailwind,shadcn,zustand,tanstack-query,vitest --yes
   ```

3. **Straight from the site, no terminal.** Download a ZIP, or create a GitHub repository with the project in it.

4. **Ask your AI agent.** Add pickstack to Claude Code once, then ask in plain words, e.g. _"create a Vue app with Pinia, Vue Router and Vitest in ~/projects"_. See [For AI agents](#for-ai-agents-mcp).

There is nothing to install: `npm create pickstack@latest` downloads and runs the CLI in one step. (`npm i create-pickstack`, which npm shows for every package, only puts it in `node_modules`.)

## Add modules later

Every project records what it was created with in `pickstack.json`. From inside the project, add modules at any time:

```bash
npx create-pickstack@latest add zustand vitest
npx create-pickstack@latest add tailwind --dry-run   # show what would change, write nothing
```

What happens to each file:

| Mark         | Meaning                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `+ new`      | A new file is written.                                                                           |
| `~ updated`  | A generated file you never edited is updated.                                                    |
| `~ merged`   | Your edited `package.json` keeps your changes and gets the new dependencies, scripts and fields. |
| `! conflict` | A file you edited is left as it is; its new version is saved beside it as `<file>.pickstack`.    |
| `- deleted`  | A generated file you deleted stays deleted.                                                      |

Modules that move the app into a folder (`express`, `nestjs`, `turborepo`, `module-federation`) need a new project, and `add` says so. `add` works in projects created with create-pickstack 0.8 or later.

## What you can pick

**10 frameworks:** React, Vue, Angular, Svelte, SolidJS, Preact, Next.js, Nuxt, SvelteKit and Astro, in TypeScript or JavaScript, with npm, pnpm, yarn or bun.

**62 modules in 20 categories**, offered only where they work with your framework:

| Category             | Options                                                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| Styling              | Tailwind CSS, Sass                                                                                         |
| UI library           | shadcn/ui, Material UI, Chakra UI, Mantine, shadcn-vue, PrimeVue, Vuetify, shadcn-svelte, Angular Material |
| State                | Redux Toolkit, Zustand, Pinia, built-in stores                                                             |
| Routing              | React Router, TanStack Router, Vue Router, Solid Router, preact-iso                                        |
| Data fetching        | TanStack Query, Axios                                                                                      |
| Forms                | TanStack Form, React Hook Form                                                                             |
| Validation           | Zod, Yup                                                                                                   |
| Internationalization | react-i18next, Vue I18n                                                                                    |
| Backend              | Express or NestJS API, next to the app                                                                     |
| Database             | PostgreSQL with Drizzle, MongoDB                                                                           |
| Authentication       | Better Auth: email and password, GitHub and Google sign-in                                                 |
| Error monitoring     | Sentry                                                                                                     |
| Analytics            | Matomo, Plausible, Umami                                                                                   |
| AI features          | AI chat: a streaming chat page on the Vercel AI SDK with Claude (Next.js)                                  |
| Testing              | Vitest, Testing Library, Playwright                                                                        |
| Code quality         | ESLint, Prettier, Biome, Husky + lint-staged                                                               |
| SEO                  | Meta tags, sitemap, robots.txt, and `llms.txt` for AI search                                               |
| Tooling              | Turborepo, Module Federation, GitHub Actions CI, PWA, Storybook, EditorConfig, MIT license                 |
| Deploy               | Vercel, Netlify, Cloudflare, Docker                                                                        |
| AI agents            | AGENTS.md, Claude Code, Cursor, GitHub Copilot                                                             |

Conflicting picks are explained instead of hidden, and anything a module needs is added for you (Better Auth needs a database, a database needs an API).

**9 ready-made stacks** to start from: React + shadcn/ui, full-stack React + Express, Next.js + shadcn/ui, Vue + Pinia, Nuxt + shadcn-vue, SvelteKit + shadcn-svelte, Angular + Material, full-stack Angular + NestJS, and an Astro content site.

## What you get

- **Code you'd write yourself.** Plain files from each tool's official setup, with no wrapper library and no pickstack runtime. Config and entry files are written whole for your selection, not patched.
- **A home page that explains the project.** "Your stack" lists every tool with a link to its docs; "Next steps" names the file to edit and the test and lint commands. Each module's demo sits under its own heading: a counter on your state library, a form with your validation, a sign-in form, a call to your API.
- **Tests that pass on day one** when you pick a test runner, and a CI workflow when you pick GitHub Actions.
- **A full-stack layout when you need one:** the app in `web/` and the API in `server/`, with `docker-compose.yml` for the database and `.env.example` files for the settings.
- **A README** with the scripts, the setup steps for each module (API keys, database, sign-in providers) and how to push to GitHub.
- **`pickstack.json`**, so you can [add modules later](#add-modules-later).

## The website

[pickstack.online](https://pickstack.online) is the configurator, in English, Azerbaijani, Russian and Turkish.

- **Live preview.** Every pick regenerates the project in your browser: new files slide in green, changed ones flash amber, and a diff shows what a module changed in each file. You can edit a file before downloading.
- **Why pick it.** Each module has an info card: what it's for, its pros and cons, the files and packages it brings, and how much JavaScript it adds to the browser.
- **Architecture view.** The stack as a diagram: what runs in the browser, the API and database behind it, the services it reports to and where it deploys.
- **Compare.** Two stacks side by side: packages, versions and files.
- **Share.** A link to your exact stack, with its own preview image.
- **Search (⌘K)** for any framework, module or preset.
- **Starter templates.** A page for every framework, framework + module pair and ready-made stack (365 in all), with the exact files, packages and command.
- **Comparisons.** 54 pages like [React vs Vue](https://pickstack.online/compare/react-vs-vue/), [Next.js vs Nuxt](https://pickstack.online/compare/next-vs-nuxt/) and [Zustand vs Redux Toolkit](https://pickstack.online/compare/redux-toolkit-vs-zustand/): pros and cons, and what each adds to a real project.
- **[Versions](https://pickstack.online/versions/)**: every package version a project can get.

## Every combination is built for real

"Tested" is only as good as what runs:

- **On every change**, 355 curated stacks are generated, installed, built, type-checked, linted, format-checked and tested in CI, in four parallel shards. Every module is in at least one of them.
- **Every night**, the full pairwise set of combinations runs the same way.
- **Every Monday**, the pinned versions are checked against npm for new releases.

Versions live in one file, [`known-good.ts`](packages/core/src/versions/known-good.ts), and a new version goes in only after these runs pass. See the [test runs](https://github.com/kamranheyderli/pickstack/actions).

## For AI agents (MCP)

`create-pickstack --mcp` runs an MCP server over stdio, with four tools:

| Tool              | What it does                                                                      |
| ----------------- | --------------------------------------------------------------------------------- |
| `list_options`    | The frameworks, presets and modules, with what each supports and conflicts with.  |
| `preview_project` | The files a selection produces, and any file's content, without writing anything. |
| `create_project`  | Writes the project to a folder, with optional `git init` and install.             |
| `add_modules`     | Adds modules to a project it created, or returns the plan with `dryRun`.          |

Claude Code:

```bash
claude mcp add pickstack -- npx -y create-pickstack@latest --mcp
```

Cursor (`.cursor/mcp.json`) or VS Code (`.vscode/mcp.json`, under `"servers"`):

```json
{
  "mcpServers": {
    "pickstack": {
      "command": "npx",
      "args": ["-y", "create-pickstack@latest", "--mcp"]
    }
  }
}
```

Generated projects can also carry agent instructions: pick AGENTS.md, Claude Code, Cursor or GitHub Copilot and the project gets rules written for its stack.

## CLI reference

```text
create-pickstack [name] [options]
create-pickstack add <modules...> [--dir <path>] [--dry-run] [--yes] [--no-install]
```

| Option                 |                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `-f, --framework <id>` | `react`, `vue`, `angular`, `svelte`, `solid`, `preact`, `next`, `nuxt`, `sveltekit`, `astro` |
| `-l, --language <id>`  | `ts` (default) or `js`                                                                       |
| `-m, --modules <ids>`  | comma-separated module ids; `--list` shows them all                                          |
| `-p, --preset <id>`    | start from a ready-made stack                                                                |
| `--pm <id>`            | `npm`, `pnpm`, `yarn` or `bun` (default: the one running the command)                        |
| `--site-url <url>`     | public origin for canonical URLs, sitemap and `llms.txt`                                     |
| `-o, --open <editor>`  | open the project afterwards in `code`, `cursor`, `windsurf` or `zed`                         |
| `-y, --yes`            | don't ask; use defaults for anything not given                                               |
| `--no-install`         | skip installing dependencies                                                                 |
| `--no-git`             | skip `git init`                                                                              |
| `--list`               | list frameworks, presets and modules                                                         |
| `--mcp`                | run as an MCP server for AI agents                                                           |

Requires Node.js 22.12 or later.

## Development

A pnpm monorepo:

- `packages/core`: the generator. It depends on neither the DOM nor Node, so the same code runs in the browser and in the CLI.
- `packages/cli`: `create-pickstack`, the CLI and the MCP server.
- `apps/web`: the site, with its prerendered template and comparison pages.

```bash
pnpm install
pnpm dev              # the site
pnpm test             # unit and snapshot tests
pnpm typecheck
pnpm lint
pnpm smoke --quick    # builds the 355 curated stacks
```

The plan and the support matrix live in [docs/SPEC.md](docs/SPEC.md), and what each release changed in [CHANGELOG.md](CHANGELOG.md). Ideas, module requests and bug reports are welcome in [issues](https://github.com/kamranheyderli/pickstack/issues/new/choose).

## License

[MIT](LICENSE)
