# Changelog

Releases of [`create-pickstack`](https://www.npmjs.com/package/create-pickstack). Changes to the site at [pickstack.online](https://pickstack.online) ship on every push and are listed only when they matter for a release.

## 0.8.1 — 2026-11-30

- The npm page shows the demo, the `add` command and AI chat at the top.
- More search keywords on npm, and a shorter description.

## 0.8.0 — 2026-11-30

- **`create-pickstack add <modules...>`** adds modules to a project you already created. Every project now has a `pickstack.json` that records the selection and a hash of each generated file, so `add` knows which files you edited:
  - new files are written, and generated files you never edited are updated;
  - an edited `package.json` keeps your changes and gets the new dependencies and scripts;
  - an edited file is left as it is, and its new version is saved beside it as `<file>.pickstack`;
  - `--dry-run` shows the plan and writes nothing.
- The MCP server has a fourth tool, `add_modules`.

## 0.7.2 — 2026-11-30

- The generated README ends with a "Created with pickstack" line.

## 0.7.1 — 2026-11-30

- Each module's demo on the home page sits under its own heading.

## 0.7.0 — 2026-11-30

- **AI chat** (`ai-chat`, Next.js): a streaming chat page on the Vercel AI SDK with Claude.
- The home page of a new project is a stack guide: every tool with a link to its docs, and the next steps.

## 0.6.0 — 2026-11-30

- Better Auth adds **GitHub and Google sign-in** next to email and password.

## 0.5.1 — 2026-11-29

- The package includes its license file.

## 0.5.0 — 2026-11-27

- A **Validation** category: Zod or Yup for the forms.
- **Sentry** error monitoring for React, Vue, Solid and Preact.
- An **Analytics** category: Matomo, Plausible and Umami.

## 0.4.1 — 2026-11-27

- Multi-select categories offer "None" in the prompts.

## 0.4.0 — 2026-11-26

- **Better Auth**: email and password sign-in on the Express API, with a sign-in panel in React, Vue, Svelte, Solid, Preact and Angular.
- `--open <editor>` opens the project in VS Code, Cursor, Windsurf or Zed.

## 0.3.1 — 2026-11-26

- **Full-stack:** Express or NestJS next to the app, MongoDB, and PostgreSQL with Drizzle (also for Next.js, Nuxt and SvelteKit).
- Full-stack presets for React + Express and Angular + NestJS.

## 0.3.0 — 2026-11-25

- `create-pickstack --mcp` runs an **MCP server**, so AI agents can list options, preview and create projects.

## 0.2.0 — 2026-11-25

- `--preset` starts from a ready-made stack.
- Deploy (Vercel, Netlify, Cloudflare, Docker), forms, i18n, PWA, Playwright and Storybook modules.

## 0.1.0 — 2026-11-25

- First release: 10 frameworks, an interactive prompt and a command that creates the same project without questions.
