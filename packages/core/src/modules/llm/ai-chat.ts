import { file } from "../../engine/code";
import { demoClasses } from "../../frameworks/shared/demo";
import type { Ctx, Module, ProjectModel } from "../../types";

/** The model the route asks; one line to change for another Claude model. */
const MODEL = "claude-opus-5-5";

/**
 * A streaming chat page on the Vercel AI SDK, following its Next.js App Router quickstart:
 * `app/api/chat` streams the model's answer with `streamText`, and `app/chat` renders it with
 * `useChat` from `@ai-sdk/react`. The model is Claude through `@ai-sdk/anthropic`, which reads
 * `ANTHROPIC_API_KEY`; the key stays on the server.
 */
export const aiChat: Module = {
  id: "ai-chat",
  name: "AI chat",
  category: "llm",
  description: {
    az: "Vercel AI SDK ilə hazır chat səhifəsi: cavab Claude-dan axınla gəlir, API açarı serverdə qalır.",
    en: "A ready chat page on the Vercel AI SDK: Claude's answer streams in, and the API key stays on the server.",
    ru: "Готовая страница чата на Vercel AI SDK: ответ Claude приходит потоком, а API-ключ остаётся на сервере.",
    tr: "Vercel AI SDK ile hazır sohbet sayfası: Claude'un yanıtı akışla gelir, API anahtarı sunucuda kalır.",
  },
  frameworks: ["next"],
  apply(model, ctx) {
    model.pkg.dependencies
      .add("ai")
      .add("@ai-sdk/react")
      .add("@ai-sdk/anthropic")
      .add("zod");
    model.env["ANTHROPIC_API_KEY"] = "";
    model.files.set(`app/api/chat/route.${ctx.ext.script}`, routeFile(ctx));
    model.files.set(`app/chat/page.${ctx.ext.component}`, chatPage(model, ctx));
    model.demo.links.push({ path: "/chat", label: "Chat" });
    model.readme.stack.push("AI SDK");
    model.readme.sections.push({
      title: "AI chat",
      body: [
        "`/chat` streams answers from Claude through the [AI SDK](https://ai-sdk.dev). Create an API key at https://platform.claude.com/settings/keys, copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`, then restart the dev server.",
        "",
        `The route is \`app/api/chat/route.${ctx.ext.script}\`: change the model there (\`${MODEL}\`), add a system prompt or tools. The key is only read on the server.`,
      ].join("\n"),
    });
  },
};

function routeFile(ctx: Ctx): string {
  const ts = ctx.isTs;
  return file([
    'import { anthropic } from "@ai-sdk/anthropic";',
    "import {",
    "  convertToModelMessages,",
    "  createUIMessageStreamResponse,",
    "  streamText,",
    "  toUIMessageStream,",
    ...(ts ? ["  type UIMessage,"] : []),
    '} from "ai";',
    "",
    "// Long answers can stream for a while; hosts that cap function time read this.",
    "export const maxDuration = 60;",
    "",
    `export async function POST(req${ts ? ": Request" : ""}) {`,
    `  const { messages }${ts ? ": { messages: UIMessage[] }" : ""} = await req.json();`,
    "",
    "  const result = streamText({",
    `    model: anthropic("${MODEL}"),`,
    '    system: "You are a helpful assistant inside a web app. Keep answers short.",',
    "    messages: await convertToModelMessages(messages),",
    "  });",
    "",
    "  return createUIMessageStreamResponse({",
    "    stream: toUIMessageStream({ stream: result.stream }),",
    "  });",
    "}",
  ]);
}

/** A client component: the conversation, a hint when the model can't answer, and the input. */
function chatPage(model: ProjectModel, ctx: Ctx): string {
  const cls = demoClasses(model);
  const tw = model.styles.mode === "tailwind";
  const attr = (classes: string) => (tw ? ` className="${classes}"` : "");
  return file([
    '"use client";',
    "",
    'import { useChat } from "@ai-sdk/react";',
    ctx.isTs
      ? 'import { type FormEvent, useState } from "react";'
      : 'import { useState } from "react";',
    "",
    "export default function Chat() {",
    '  const [input, setInput] = useState("");',
    "  const { messages, sendMessage, status, error } = useChat();",
    '  const busy = status === "submitted" || status === "streaming";',
    "",
    `  function send(event${ctx.isTs ? ": FormEvent<HTMLFormElement>" : ""}) {`,
    "    event.preventDefault();",
    "    const text = input.trim();",
    "    if (!text) return;",
    "    sendMessage({ text });",
    '    setInput("");',
    "  }",
    "",
    "  return (",
    `    <section className="${cls.page}">`,
    `      <h1 className="${cls.title}">Chat</h1>`,
    `      <ul${attr("flex w-full max-w-xl flex-col gap-3")}>`,
    "        {messages.map((message) => (",
    `          <li key={message.id}${attr("whitespace-pre-wrap")}>`,
    '            <strong>{message.role === "user" ? "You" : "Claude"}: </strong>',
    "            {message.parts",
    '              .map((part) => (part.type === "text" ? part.text : ""))',
    '              .join("")}',
    "          </li>",
    "        ))}",
    "      </ul>",
    "      {error && (",
    `        <p className="${cls.text}">`,
    "          No answer from the model. Is ANTHROPIC_API_KEY set in .env?",
    "        </p>",
    "      )}",
    `      <form onSubmit={send} className="${cls.row}">`,
    "        <input",
    ...(tw
      ? ['          className="rounded-lg border border-slate-300 px-3 py-2"']
      : []),
    "          value={input}",
    "          onChange={(event) => setInput(event.currentTarget.value)}",
    '          placeholder="Ask something…"',
    '          aria-label="Message"',
    "        />",
    `        <button className="${cls.btn}" type="submit" disabled={busy}>`,
    "          Send",
    "        </button>",
    "      </form>",
    "    </section>",
    "  );",
    "}",
  ]);
}
