import { useState, type ReactNode } from "react";
import { useT } from "../i18n";
import { GitHubMark, UiIcon } from "../lib/icons";

interface HowItWorksProps {
  /** The create command for the current selection, shown in the second card. */
  command: string;
  /** Scrolls to the framework picker, where choosing starts. */
  onStart: () => void;
}

/** Adds pickstack's MCP server to Claude Code; other agents take the JSON in the README. */
const AGENT_COMMAND =
  "claude mcp add pickstack -- npx -y create-pickstack@latest --mcp";
const AGENT_DOCS = "https://github.com/kamranheyderli/pickstack#for-ai-agents";

/**
 * Four ways to the same project, in plain words (on phones, just the titles and commands): the interactive CLI, the site's picks as one
 * command, straight from the site (ZIP, GitHub) without a terminal, or by asking an AI agent
 * through pickstack's MCP server.
 */
export function HowItWorks({ command, onStart }: HowItWorksProps) {
  const t = useT();
  return (
    <section aria-labelledby="ways-heading" className="mb-8">
      <h2 id="ways-heading" className="mt-0 mb-1 text-sm font-semibold">
        {t("ways.title")}
      </h2>
      <p className="mt-0 mb-3 text-sm text-muted max-md:hidden">
        {t("ways.intro")}
      </p>
      <ol className="m-0 grid list-none gap-2 p-0 md:grid-cols-2 md:gap-3 xl:grid-cols-4">
        <Way
          step={1}
          icon={<UiIcon name="terminal" />}
          title={t("ways.cli.title")}
          badge={t("ways.cli.badge")}
          body={t("ways.cli.body")}
        >
          <code className="block truncate rounded-lg border border-white/10 bg-code px-3 py-2 font-mono text-xs text-code-ink">
            <span className="text-emerald-400 select-none">$ </span>
            npm create pickstack@latest
          </code>
        </Way>
        <Way
          step={2}
          icon={<UiIcon name="copy" />}
          title={t("ways.command.title")}
          body={t("ways.command.body")}
        >
          <code
            className="block truncate rounded-lg border border-white/10 bg-code px-3 py-2 font-mono text-xs text-code-ink"
            title={command}
          >
            <span className="text-emerald-400 select-none">$ </span>
            {command}
          </code>
        </Way>
        <Way
          step={3}
          icon={<UiIcon name="download" />}
          title={t("ways.site.title")}
          body={t("ways.site.body")}
        >
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0 text-xs font-medium">
            <li className="inline-flex items-center gap-1 rounded-md border border-line bg-panel-2 px-2 py-1">
              <UiIcon name="download" size={12} />
              {t("ways.site.zip")}
            </li>
            <li className="inline-flex items-center gap-1 rounded-md border border-line bg-panel-2 px-2 py-1">
              <GitHubMark size={12} />
              GitHub
            </li>
          </ul>
        </Way>
        <Way
          step={4}
          icon={<UiIcon name="sparkles" />}
          title={t("ways.agent.title")}
          badge={t("ways.agent.badge")}
          body={t("ways.agent.body")}
        >
          <AgentCommand />
        </Way>
      </ol>
      <button
        type="button"
        onClick={onStart}
        className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {t("ways.start")}
        <span aria-hidden="true">↓</span>
      </button>
    </section>
  );
}

function Way({
  step,
  icon,
  title,
  badge,
  body,
  children,
}: {
  step: number;
  icon: ReactNode;
  title: string;
  badge?: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <li className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-line bg-panel p-3 shadow-sm md:gap-3 md:p-4">
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
          {icon}
        </span>
        <h3 className="m-0 text-sm font-semibold">
          <span className="mr-1 text-muted">{step}.</span>
          {title}
        </h3>
        {badge && (
          <span className="ml-auto rounded-full bg-success-soft px-2 py-0.5 text-[0.65rem] font-semibold text-success">
            {badge}
          </span>
        )}
      </div>
      {/* On phones the title and the command say enough; the page is long there. */}
      <p className="m-0 flex-1 text-sm text-muted max-md:hidden">{body}</p>
      {children}
    </li>
  );
}

/** The MCP setup command with a copy button, and where other agents' setup lives. */
function AgentCommand() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-w-0 items-center gap-1 rounded-lg border border-white/10 bg-code py-1 pr-1 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-xs text-code-ink"
          title={AGENT_COMMAND}
        >
          <span className="text-emerald-400 select-none">$ </span>
          {AGENT_COMMAND}
        </code>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(AGENT_COMMAND);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
          aria-label={t("command.copy")}
          title={t("command.copy")}
          className="cursor-pointer rounded-md p-1.5 text-code-ink/70 hover:text-code-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <UiIcon name={copied ? "check" : "copy"} size={14} />
        </button>
      </div>
      <a
        href={AGENT_DOCS}
        target="_blank"
        rel="noreferrer"
        className="text-xs font-medium text-accent hover:underline"
      >
        {t("ways.agent.others")}
      </a>
    </div>
  );
}
