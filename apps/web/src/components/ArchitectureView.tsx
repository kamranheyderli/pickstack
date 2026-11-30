import type { ReactNode } from "react";
import type { SimpleIcon } from "simple-icons";
import { useT } from "../i18n";
import type { Architecture, ArchNode } from "../lib/architecture";
import {
  BrandIcon,
  frameworkIcons,
  LetterIcon,
  moduleIcons,
} from "../lib/icons";

interface ArchitectureViewProps {
  arch: Architecture;
  /** Same height as the code view it replaces. */
  className: string;
}

function NodeIcon({ node, size }: { node: ArchNode; size: number }) {
  const icon =
    (frameworkIcons as Partial<Record<string, SimpleIcon>>)[node.id] ??
    moduleIcons[node.id];
  return icon ? (
    <BrandIcon icon={icon} size={size} />
  ) : (
    <LetterIcon label={node.name} size={size} />
  );
}

/** One box: a small caption (where it runs), the icon and name, and its parts. */
function Box({
  caption,
  node,
  step = 0,
  children,
}: {
  caption: string;
  node: ArchNode;
  /** Its place in the flow: boxes appear one after another. */
  step?: number;
  children?: ReactNode;
}) {
  return (
    <div
      style={{ animationDelay: `${step * 140}ms` }}
      className="flex min-w-0 animate-rise flex-col gap-2 rounded-xl border border-line bg-panel-2 p-3 md:min-w-44"
    >
      <span className="text-[0.65rem] font-medium tracking-wider text-muted uppercase">
        {caption}
      </span>
      <span className="flex items-center gap-2 text-sm font-semibold">
        <NodeIcon node={node} size={18} />
        {node.name}
      </span>
      {children}
    </div>
  );
}

/** An arrow between boxes with what travels along it: across on wide screens, down on narrow. */
function Arrow({ label, step }: { label: string; step: number }) {
  return (
    <div
      aria-hidden="true"
      style={{ animationDelay: `${step * 140 - 70}ms` }}
      className="flex shrink-0 animate-draw flex-col items-center justify-center gap-1 py-1 text-[0.7rem] text-muted md:px-1 md:py-0"
    >
      <span className="font-mono">{label}</span>
      <span className="text-base leading-none text-accent">
        <span className="md:hidden">↓</span>
        <span className="max-md:hidden">→</span>
      </span>
    </div>
  );
}

/**
 * The stack as a picture: what runs in the browser, the API and data behind it, the services
 * it reports to, where it deploys, and the tools that only run at build time.
 */
export function ArchitectureView({ arch, className }: ArchitectureViewProps) {
  const t = useT();
  return (
    <section
      aria-label={t("arch.title")}
      className={`flex flex-col gap-5 overflow-auto p-5 ${className}`}
    >
      <div className="flex flex-col items-stretch md:flex-row md:items-center">
        <Box caption={t("arch.browser")} node={arch.app}>
          {arch.app.parts.length > 0 && (
            <ul className="m-0 flex max-w-72 list-none flex-wrap gap-1 p-0">
              {arch.app.parts.map((part) => (
                <li
                  key={part}
                  className="rounded-md border border-line bg-panel px-1.5 py-0.5 text-xs text-ink/80"
                >
                  {part}
                </li>
              ))}
            </ul>
          )}
        </Box>
        {arch.api && (
          <>
            <Arrow
              step={1}
              label={
                arch.api.kind === "proxied" ? "/api" : t("arch.serverRoutes")
              }
            />
            <div className="flex flex-col gap-2">
              <Box
                step={1}
                caption={
                  arch.api.kind === "proxied" ? t("arch.api") : t("arch.server")
                }
                node={arch.api}
              />
              {arch.auth && (
                <Box step={1} caption={t("arch.auth")} node={arch.auth} />
              )}
            </div>
          </>
        )}
        {arch.database && (
          <>
            <Arrow step={2} label={t("arch.queries")} />
            <Box step={2} caption={t("arch.database")} node={arch.database} />
          </>
        )}
      </div>

      {!arch.api && (
        <p className="m-0 text-sm text-muted">{t("arch.frontendOnly")}</p>
      )}

      {arch.services.length > 0 && (
        <Row title={t("arch.services")}>
          {arch.services.map((service) => (
            <Chip key={service.id} node={service} />
          ))}
        </Row>
      )}
      {arch.deploy && (
        <Row title={t("arch.deploy")}>
          <Chip node={arch.deploy} />
        </Row>
      )}
      {arch.tooling.length > 0 && (
        <Row title={t("arch.tooling")}>
          {arch.tooling.map((name) => (
            <li
              key={name}
              className="rounded-md border border-line px-2 py-1 text-xs text-muted"
            >
              {name}
            </li>
          ))}
        </Row>
      )}
    </section>
  );
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
        {title}
      </h3>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">{children}</ul>
    </div>
  );
}

function Chip({ node }: { node: ArchNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-md border border-line bg-panel-2 px-2 py-1 text-xs font-medium">
      <NodeIcon node={node} size={14} />
      {node.name}
    </li>
  );
}
