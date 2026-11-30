import type { Module } from "../types";
import { agentsMdModule } from "./ai/agents-md";
import { claudeCode } from "./ai/claude-code";
import { copilot } from "./ai/copilot";
import { cursor } from "./ai/cursor";
import { axios } from "./data/axios";
import { tanstackQuery } from "./data/tanstack-query";
import { biome } from "./quality/biome";
import { eslint } from "./quality/eslint";
import { huskyLintStaged } from "./quality/husky-lint-staged";
import { prettier } from "./quality/prettier";
import { preactIso } from "./routing/preact-iso";
import { reactRouter } from "./routing/react-router";
import { solidRouter } from "./routing/solid-router";
import { tanstackRouter } from "./routing/tanstack-router";
import { vueRouter } from "./routing/vue-router";
import { builtin } from "./state/builtin";
import { pinia } from "./state/pinia";
import { aio } from "./seo/aio";
import { seo } from "./seo/seo";
import { reduxToolkit } from "./state/redux-toolkit";
import { zustand } from "./state/zustand";
import { sass } from "./style/sass";
import { tailwind } from "./style/tailwind";
import { angularMaterial } from "./ui/angular-material";
import { chakraUi } from "./ui/chakra-ui";
import { mantine } from "./ui/mantine";
import { mui } from "./ui/mui";
import { shadcn } from "./ui/shadcn";
import { primevue } from "./ui/primevue";
import { shadcnSvelte } from "./ui/shadcn-svelte";
import { shadcnVue } from "./ui/shadcn-vue";
import { vuetify } from "./ui/vuetify";
import { moduleFederation } from "./tooling/module-federation";
import { cloudflare } from "./deploy/cloudflare";
import { docker } from "./deploy/docker";
import { netlify } from "./deploy/netlify";
import { vercel } from "./deploy/vercel";
import { reactHookForm } from "./forms/react-hook-form";
import { tanstackForm } from "./forms/tanstack-form";
import { yup, zod } from "./forms/validation";
import { reactI18next } from "./i18n/react-i18next";
import { vueI18n } from "./i18n/vue-i18n";
import { express } from "./backend/express";
import { nestjs } from "./backend/nestjs";
import { drizzle } from "./backend/drizzle";
import { mongodb } from "./backend/mongodb";
import { betterAuth } from "./auth/better-auth";
import { sentry } from "./monitoring/sentry";
import { aiChat } from "./llm/ai-chat";
import { matomo, plausible, umami } from "./analytics/analytics";
import { editorconfig } from "./tooling/editorconfig";
import { pwa } from "./tooling/pwa";
import { storybook } from "./tooling/storybook";
import { githubActionsModule } from "./tooling/github-actions";
import { license } from "./tooling/license";
import { turborepo } from "./tooling/turborepo";
import { testingLibrary } from "./testing/testing-library";
import { playwright } from "./testing/playwright";
import { vitest } from "./testing/vitest";

export const modules: readonly Module[] = [
  tailwind,
  sass,
  shadcn,
  mui,
  chakraUi,
  mantine,
  shadcnVue,
  primevue,
  vuetify,
  shadcnSvelte,
  angularMaterial,
  reduxToolkit,
  zustand,
  pinia,
  builtin,
  reactRouter,
  vueRouter,
  solidRouter,
  tanstackRouter,
  preactIso,
  axios,
  tanstackQuery,
  vitest,
  testingLibrary,
  playwright,
  eslint,
  prettier,
  biome,
  huskyLintStaged,
  seo,
  aio,
  turborepo,
  moduleFederation,
  githubActionsModule,
  editorconfig,
  license,
  pwa,
  storybook,
  tanstackForm,
  reactHookForm,
  zod,
  yup,
  reactI18next,
  vueI18n,
  express,
  nestjs,
  mongodb,
  drizzle,
  betterAuth,
  sentry,
  matomo,
  plausible,
  umami,
  aiChat,
  vercel,
  netlify,
  cloudflare,
  docker,
  agentsMdModule,
  claudeCode,
  cursor,
  copilot,
];

const byId = new Map(modules.map((m) => [m.id, m]));

export function getModule(id: string): Module | undefined {
  return byId.get(id);
}
