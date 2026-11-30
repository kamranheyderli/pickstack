import { getModule, type Selection, type Tradeoffs } from "@stackforge/core";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../i18n";
import { formatSize, moduleSize } from "../lib/bundleSize";
import { BrandIcon, LetterIcon, moduleIcons, UiIcon } from "../lib/icons";
import { moduleEffect, type ModuleEffectResult } from "../lib/moduleEffect";
import { reasonText } from "./OptionsPanel";

interface ModuleInfoDialogProps {
  /** The module to explain, or null when closed. */
  id: string | null;
  selection: Selection;
  onClose: () => void;
}

/** Files listed by name; the rest are counted. */
const FILES = 10;

/**
 * What a module is and what it would do to this project: the files it adds or changes and the
 * packages it brings, worked out by generating the project with and without it.
 */
export function ModuleInfoDialog({
  id,
  selection,
  onClose,
}: ModuleInfoDialogProps) {
  const t = useT();
  const locale = useLocale();
  const ref = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState<{
    id: string;
    value: ModuleEffectResult;
  } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (id && !dialog.open) dialog.showModal();
    else if (!id && dialog.open) dialog.close();
  }, [id]);

  // Loaded with the first dialog: every module's points in four languages.
  const [allTradeoffs, setAllTradeoffs] = useState<Readonly<
    Record<string, Tradeoffs>
  > | null>(null);
  useEffect(() => {
    if (!id || allTradeoffs) return;
    void import("@stackforge/core/tradeoffs").then((m) =>
      setAllTradeoffs(m.tradeoffs),
    );
  }, [id, allTradeoffs]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    void moduleEffect(selection, id).then((value) => {
      if (!cancelled) setResult({ id, value });
    });
    return () => {
      cancelled = true;
    };
  }, [id, selection]);

  const mod = id ? getModule(id) : undefined;
  const tradeoffs = id ? allTradeoffs?.[id] : undefined;
  const icon = id ? moduleIcons[id] : undefined;
  const loaded = result && result.id === id ? result.value : null;
  const size = id ? moduleSize(selection.framework, id) : undefined;
  const name = (moduleId: string) => getModule(moduleId)?.name ?? moduleId;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="module-info-title"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-2xl outline-none backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      {mod && (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-2">
            {icon ? (
              <BrandIcon icon={icon} size={20} />
            ) : (
              <LetterIcon label={mod.name} size={20} />
            )}
            <h2 id="module-info-title" className="m-0 text-base font-semibold">
              {mod.name}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("github.close")}
              className="ml-auto cursor-pointer rounded-md p-1 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <UiIcon name="close" size={16} />
            </button>
          </div>
          <p className="m-0 text-sm text-muted">{mod.description[locale]}</p>

          {tradeoffs && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  [
                    "pros",
                    "info.pros",
                    "check",
                    "text-emerald-600 dark:text-emerald-400",
                  ],
                  [
                    "cons",
                    "info.cons",
                    "close",
                    "text-amber-600 dark:text-amber-400",
                  ],
                ] as const
              ).map(([side, title, icon, tone]) => (
                <section key={side} className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
                    {t(title)}
                  </h3>
                  <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                    {tradeoffs[side].map((point) => (
                      <li key={point.en} className="flex gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 shrink-0 ${tone}`}
                        >
                          <UiIcon name={icon} size={14} />
                        </span>
                        {point[locale]}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {!loaded && (
            <p role="status" className="m-0 text-sm text-muted">
              {t("info.working")}
            </p>
          )}

          {loaded && !loaded.ok && (
            <p className="m-0 rounded-lg border border-line bg-panel-2 px-3 py-2 text-sm">
              {reasonText(loaded.error, selection, t)}
            </p>
          )}

          {loaded?.ok && (
            <>
              {size !== undefined && (
                <p className="m-0 text-sm" title={t("size.hint")}>
                  {size <= 0
                    ? t("info.sizeNone")
                    : t("info.size", { size: formatSize(size, locale) })}
                </p>
              )}
              {loaded.effect.alsoAdded.length > 0 && (
                <p className="m-0 text-sm">
                  {t("info.alsoAdds", {
                    modules: loaded.effect.alsoAdded.map(name).join(", "),
                  })}
                </p>
              )}
              <section className="flex flex-col gap-1.5">
                <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
                  {t("info.files", {
                    added: loaded.effect.added.length,
                    changed: loaded.effect.changed.length,
                  })}
                </h3>
                <ul className="m-0 flex list-none flex-col gap-0.5 p-0 font-mono text-xs">
                  {[
                    ...loaded.effect.added.map((path) => ({
                      path,
                      added: true,
                    })),
                    ...loaded.effect.changed.map((path) => ({
                      path,
                      added: false,
                    })),
                  ]
                    .slice(0, FILES)
                    .map(({ path, added }) => (
                      <li key={path} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`size-1.5 shrink-0 rounded-full ${added ? "bg-emerald-500" : "bg-amber-500"}`}
                        />
                        <span className="truncate">{path}</span>
                        <span className="sr-only">
                          {added
                            ? t("changes.newFile")
                            : t("changes.changedFile")}
                        </span>
                      </li>
                    ))}
                </ul>
                {loaded.effect.added.length + loaded.effect.changed.length >
                  FILES && (
                  <p className="m-0 text-xs text-muted">
                    {t("info.more", {
                      count:
                        loaded.effect.added.length +
                        loaded.effect.changed.length -
                        FILES,
                    })}
                  </p>
                )}
              </section>
              {loaded.effect.packages.length > 0 && (
                <section className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
                    {t("info.packages")}
                  </h3>
                  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                    {loaded.effect.packages.map((pkg) => (
                      <li key={pkg}>
                        <a
                          href={`https://www.npmjs.com/package/${pkg}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex rounded-md border border-line bg-panel-2 px-2 py-0.5 font-mono text-xs text-ink no-underline hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          {pkg}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
          <AddCommand id={mod.id} />
        </div>
      )}
    </dialog>
  );
}

/** The command that adds this module to a project pickstack created earlier. */
function AddCommand({ id }: { id: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const command = `npx create-pickstack@latest add ${id}`;
  return (
    <section className="flex flex-col gap-1.5 border-t border-line pt-4">
      <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
        {t("info.addLater")}
      </h3>
      <div className="flex min-w-0 items-center gap-1 rounded-lg border border-white/10 bg-code py-1 pr-1 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-xs text-code-ink"
          title={command}
        >
          <span className="text-emerald-400 select-none">$ </span>
          {command}
        </code>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(command);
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
      <p className="m-0 text-xs text-muted">{t("info.addLaterHint")}</p>
    </section>
  );
}
