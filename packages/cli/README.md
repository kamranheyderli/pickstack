# create-pickstack

**Pick a framework and tools, get a ready-to-run, tested web project — from the terminal, the web or your AI agent.**

[Website](https://pickstack.online) · [GitHub](https://github.com/kamranheyderli/pickstack) · [Starter templates](https://pickstack.online/stacks/) · [Changelog](https://github.com/kamranheyderli/pickstack/blob/master/CHANGELOG.md)

[![pickstack in action: picking modules on the site, the files changing, and the architecture diagram](https://raw.githubusercontent.com/kamranheyderli/pickstack/master/.github/assets/demo.gif)](https://github.com/kamranheyderli/pickstack/blob/master/.github/assets/demo.mp4)

**10 frameworks** (React, Vue, Angular, Svelte, SolidJS, Preact, Next.js, Nuxt, SvelteKit, Astro) and **62 modules**: Tailwind and shadcn/ui, state, routing, data fetching, forms with Zod or Yup, Vitest and Playwright, ESLint or Biome, Sentry, analytics, SEO, AI agent configs, an AI chat page on the Vercel AI SDK, deploy configs, and optionally an Express or NestJS API with PostgreSQL or MongoDB and Better Auth sign-in. Every combination it offers is checked with a real install, build, lint and test.

Already have a project? [Add modules later](#add-modules-later) with `npx create-pickstack add`.

```bash
npm create pickstack@latest
pnpm create pickstack
yarn create pickstack
bun create pickstack
```

> There is nothing to install: `npm create pickstack@latest` downloads and runs this package in one step. (`npm i create-pickstack`, which npm shows for every package, only adds it to `node_modules`.)

## Full-stack

For React, Vue, Svelte, Solid, Preact and Angular, pick a backend and a database: the app goes to `web/`, the API to `server/`, and `docker-compose.yml` runs the database locally. Next.js, Nuxt and SvelteKit use their own server, so they only ask for the database.

```bash
npm create pickstack@latest my-app -- --preset react-fullstack
npm create pickstack@latest my-app -- --framework react --modules nestjs,drizzle --yes
npm create pickstack@latest my-app -- --framework vue --modules express,drizzle,better-auth --yes
```

Add `better-auth` for email and password sign-in: the API serves `/api/auth` with Better Auth, users and sessions are stored in the database you picked, and the app gets a sign-in and sign-up form.

## Forms, monitoring and analytics

```bash
npm create pickstack@latest my-app -- --framework react --modules react-hook-form,yup,sentry,matomo --yes
```

- **Validation:** forms use Zod by default; add `yup` to validate with Yup instead.
- **Sentry** (`sentry`): errors and traces with the framework's own Sentry SDK. It stays off until you set `VITE_SENTRY_DSN`.
- **Analytics** (`matomo`, `plausible` or `umami`): page views, including client-side navigations. Nothing is sent until the provider's settings are in `.env`.

It asks for the project name, framework, language and the modules for each category. The modules shown are only those that work with your framework, and options that conflict with your earlier picks are shown with the reason.

## Without questions

```bash
npm create pickstack@latest my-app -- --framework vue --modules tailwind,pinia,vue-router,vitest --yes
pnpm create pickstack my-app --framework next --modules tailwind,shadcn,claude-code --yes
```

The web configurator shows the exact command for any selection.

| Option                 |                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `-f, --framework <id>` | `react`, `vue`, `angular`, `svelte`, `solid`, `preact`, `next`, `nuxt`, `sveltekit`, `astro` |
| `-l, --language <id>`  | `ts` (default) or `js`                                                                       |
| `-m, --modules <ids>`  | comma-separated module ids; `--list` shows them all                                          |
| `--pm <id>`            | `npm`, `pnpm`, `yarn` or `bun` (default: the one running the command)                        |
| `--site-url <url>`     | public origin for canonical URLs, sitemap and `llms.txt`                                     |
| `-o, --open <editor>`  | open the project afterwards in `code` (VS Code), `cursor`, `windsurf` or `zed`               |
| `-y, --yes`            | don't ask; use defaults for anything not given                                               |
| `--no-install`         | skip installing dependencies                                                                 |
| `--no-git`             | skip `git init`                                                                              |
| `--list`               | list frameworks and modules                                                                  |

## Add modules later

Every project has a `pickstack.json` that records what it was created with. Inside the project, add modules at any time:

```bash
npx create-pickstack@latest add zustand vitest
npx create-pickstack@latest add tailwind --dry-run   # show what would change, write nothing
```

New files are written and generated files you never edited are updated. An edited `package.json` keeps your changes and gets the new dependencies and scripts. A file you edited is left as it is: its new version is saved beside it as `<file>.pickstack`, for you to merge. Modules that move the app into a folder (`express`, `nestjs`, `turborepo`, `module-federation`) need a new project.

| Option             |                                              |
| ------------------ | -------------------------------------------- |
| `-d, --dir <path>` | the project (default: the current directory) |
| `--dry-run`        | show the plan, write nothing                 |
| `-y, --yes`        | write without asking                         |
| `--no-install`     | skip installing the new packages             |

## For AI agents (MCP)

`create-pickstack --mcp` runs an MCP server over stdio, so Claude Code, Cursor or any MCP client can create projects for you. It has four tools:

- `list_options`: the frameworks, presets and modules, with what each supports and conflicts with.
- `preview_project`: the files a selection produces, without writing anything.
- `create_project`: writes the project to a folder, with optional `git init` and install.
- `add_modules`: adds modules to a project it created, or returns the plan with `dryRun`.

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

Then ask, for example: "Create a Vue app with Pinia, Vue Router and Vitest in ~/projects", or later "Add Vitest to this project".

Requires Node.js 22.12 or later.

## License

MIT
