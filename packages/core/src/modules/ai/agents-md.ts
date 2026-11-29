import type { Module } from "../../types";
import { agentsMd } from "./guide";

/**
 * AGENTS.md (agents.md): one tool-neutral guide to this project that Codex, Cursor, Copilot's
 * agent, Gemini CLI, Claude Code and others read. The tool-specific modules build on it.
 */
export const agentsMdModule: Module = {
  id: "agents-md",
  name: "AGENTS.md",
  category: "ai",
  description: {
    az: "Bütün AI agentlərinin oxuduğu layihə bələdçisi (əmrlər, struktur, qaydalar).",
    en: "Project guide every AI coding agent reads (commands, structure, rules).",
    ru: "Руководство по проекту для любого ИИ-агента (команды, структура, правила).",
    tr: "Her yapay zekâ kod ajanının okuduğu proje rehberi (komutlar, yapı, kurallar).",
  },
  frameworks: "all",
  order: 10,
  apply(model, ctx) {
    model.repoFiles.set("AGENTS.md", agentsMd(model, ctx));
  },
};
