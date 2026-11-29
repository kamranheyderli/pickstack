import {
  getFramework,
  getModule,
  presets,
  type Selection,
} from "@stackforge/core";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../i18n";
import { formatSize, stackSize } from "../lib/bundleSize";
import {
  compareProjects,
  generateBoth,
  packageCount,
  type GeneratedStack,
  type PackageRow,
  type StackComparison,
} from "../lib/compare";
import { UiIcon } from "../lib/icons";
import { selectionFromQuery, selectionToQuery } from "../lib/url";

interface CompareDialogProps {
  open: boolean;
  /** The stack on screen, compared on the left. */
  selection: Selection;
  /** Recent stacks as share-link query strings. */
  recent: string[];
  /** What a share link leaves out falls back to this. */
  base: Selection;
  onUse: (next: Selection) => void;
  onClose: () => void;
}

interface Result {
  key: string;
  a: GeneratedStack | null;
  b: GeneratedStack | null;
  comparison: StackComparison | null;
}

/** Files listed by name in each group; the rest are counted. */
const FILES = 12;

const stackLabel = (s: Selection) =>
  [
    getFramework(s.framework)?.name ?? s.framework,
    ...s.modules.map((id) => getModule(id)?.name ?? id),
  ].join(" + ");

/** The other stack to start with: a preset that isn't this one. */
function firstOther(selection: Selection): string {
  const current = selectionToQuery(selection);
  const preset = presets.find(
    (p) =>
      selectionToQuery({
        ...selection,
        framework: p.framework,
        modules: p.modules,
      }) !== current,
  );
  return preset ? `p:${preset.id}` : "";
}

/**
 * Two stacks side by side: the one on screen and a preset, a recent stack or a shared link.
 * Both are generated, then their JavaScript size, packages and files are lined up.
 */
export function CompareDialog({
  open,
  selection,
  recent,
  base,
  onUse,
  onClose,
}: CompareDialogProps) {
  const t = useT();
  const locale = useLocale();
  const ref = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState(() => firstOther(selection));
  const [link, setLink] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const other = ((): Selection | null => {
    if (choice === "link") {
      const query = link.includes("?") ? link.slice(link.indexOf("?")) : "";
      return query ? selectionFromQuery(query, base) : null;
    }
    if (choice.startsWith("p:")) {
      const preset = presets.find((p) => p.id === choice.slice(2));
      return preset
        ? { ...selection, framework: preset.framework, modules: preset.modules }
        : null;
    }
    if (choice.startsWith("r:"))
      return selectionFromQuery(choice.slice(2), base);
    return null;
  })();
  const key = other
    ? `${selectionToQuery(selection)}|${selectionToQuery(other)}`
    : "";
  // The effect runs when `key` changes, which stands for both selections.
  const pair = useRef({ selection, other });
  pair.current = { selection, other };

  useEffect(() => {
    const { selection: a, other: b } = pair.current;
    if (!open || !b) return;
    let cancelled = false;
    void generateBoth(a, b).then(([left, right]) => {
      if (cancelled) return;
      setResult({
        key,
        a: left,
        b: right,
        comparison:
          left && right ? compareProjects(left.files, right.files) : null,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [open, key]);

  const loaded = result?.key === key ? result : null;
  const size = (s: Selection, g: GeneratedStack) => {
    const bytes = stackSize(s.framework, [...s.modules, ...g.autoAdded]);
    return bytes === undefined
      ? t("compare.unmeasured")
      : formatSize(bytes, locale);
  };
  const differing =
    loaded?.comparison?.packages.filter((row) => row.a !== row.b) ?? [];
  const sameCount =
    (loaded?.comparison?.packages.length ?? 0) - differing.length;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="compare-title"
      className="m-auto w-[min(48rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-2xl outline-none backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-2">
          <UiIcon name="columns" size={18} />
          <h2 id="compare-title" className="m-0 text-base font-semibold">
            {t("compare.title")}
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

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            <span className="text-muted">{t("compare.with")}</span>
            <select
              value={choice}
              onChange={(e) => setChoice(e.target.value)}
              className="rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <optgroup label={t("preset.title")}>
                {presets.map((p) => (
                  <option key={p.id} value={`p:${p.id}`}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
              {recent.length > 0 && (
                <optgroup label={t("compare.recent")}>
                  {recent.map((query) => {
                    const s = selectionFromQuery(query, base);
                    return s ? (
                      <option key={query} value={`r:${query}`}>
                        {stackLabel(s)}
                      </option>
                    ) : null;
                  })}
                </optgroup>
              )}
              <option value="link">{t("compare.linkOption")}</option>
            </select>
          </label>
          {choice === "link" && (
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
              <span className="text-muted">{t("compare.link")}</span>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://pickstack.online/?f=vue&m=pinia"
                className="rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-ink focus-visible:outline-2 focus-visible:outline-accent"
              />
            </label>
          )}
        </div>

        {choice === "link" && link && !other && (
          <p role="alert" className="m-0 text-sm">
            {t("compare.linkInvalid")}
          </p>
        )}
        {other && !loaded && (
          <p role="status" className="m-0 text-sm text-muted">
            {t("info.working")}
          </p>
        )}
        {loaded && !loaded.comparison && (
          <p role="alert" className="m-0 text-sm">
            {t("compare.invalid")}
          </p>
        )}

        {other && loaded?.a && loaded.b && loaded.comparison && (
          <>
            <table className="w-full table-fixed border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="w-1/3 pb-1 font-medium" />
                  <th className="pb-1 font-medium">{t("compare.current")}</th>
                  <th className="pb-1 font-medium">{t("compare.other")}</th>
                </tr>
              </thead>
              <tbody className="[&_td]:border-t [&_td]:border-line [&_td]:py-1.5 [&_td]:align-top [&_th]:border-t [&_th]:border-line [&_th]:py-1.5 [&_th]:text-left [&_th]:font-normal [&_th]:text-muted">
                <tr>
                  <th scope="row">{t("compare.stack")}</th>
                  <td className="pr-2 break-words">{stackLabel(selection)}</td>
                  <td className="break-words">{stackLabel(other)}</td>
                </tr>
                <tr>
                  <th scope="row" title={t("size.hint")}>
                    {t("compare.size")}
                  </th>
                  <td>{size(selection, loaded.a)}</td>
                  <td>{size(other, loaded.b)}</td>
                </tr>
                <tr>
                  <th scope="row">{t("compare.packages")}</th>
                  <td>{packageCount(loaded.comparison.packages, "a")}</td>
                  <td>{packageCount(loaded.comparison.packages, "b")}</td>
                </tr>
                <tr>
                  <th scope="row">{t("compare.files")}</th>
                  <td>{loaded.a.files.size}</td>
                  <td>{loaded.b.files.size}</td>
                </tr>
              </tbody>
            </table>

            <section className="flex flex-col gap-1.5">
              <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
                {t("compare.packagesDiff", { count: differing.length })}
              </h3>
              {differing.length > 0 && (
                <div className="max-h-64 overflow-auto rounded-lg border border-line">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead className="sticky top-0 bg-panel-2 text-left font-sans text-muted [&_th]:px-2 [&_th]:py-1 [&_th]:font-medium">
                      <tr>
                        <th>{t("compare.packages")}</th>
                        <th>{t("compare.current")}</th>
                        <th>{t("compare.other")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {differing.map((row) => (
                        <PackageLine
                          key={`${row.where}/${row.name}`}
                          row={row}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {sameCount > 0 && (
                <p className="m-0 text-xs text-muted">
                  {t("compare.packagesSame", { count: sameCount })}
                </p>
              )}
            </section>

            <section className="flex flex-col gap-2">
              <h3 className="m-0 text-xs font-medium tracking-wider text-muted uppercase">
                {t("compare.files")}
              </h3>
              <FileGroup
                title={t("compare.onlyA", {
                  count: loaded.comparison.files.onlyA.length,
                })}
                paths={loaded.comparison.files.onlyA}
              />
              <FileGroup
                title={t("compare.onlyB", {
                  count: loaded.comparison.files.onlyB.length,
                })}
                paths={loaded.comparison.files.onlyB}
              />
              <FileGroup
                title={t("compare.changed", {
                  count: loaded.comparison.files.changed.length,
                })}
                paths={loaded.comparison.files.changed}
              />
              {loaded.comparison.files.same > 0 && (
                <p className="m-0 text-xs text-muted">
                  {t("compare.sameFiles", {
                    count: loaded.comparison.files.same,
                  })}
                </p>
              )}
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onUse(other)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-semibold text-accent transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {t("compare.use")}
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** One differing package: only on one side, or at two versions. */
function PackageLine({ row }: { row: PackageRow }) {
  const t = useT();
  const where = row.where ? `${row.where}/ ` : "";
  return (
    <tr className="border-t border-line [&_td]:px-2 [&_td]:py-1">
      <td className="break-all">
        <span className="text-muted">{where}</span>
        {row.name}
        {row.dev && (
          <span className="ml-1.5 text-muted">{t("compare.dev")}</span>
        )}
      </td>
      <td className={row.a ? "" : "text-muted"}>{row.a ?? "—"}</td>
      <td className={row.b ? "" : "text-muted"}>{row.b ?? "—"}</td>
    </tr>
  );
}

function FileGroup({ title, paths }: { title: string; paths: string[] }) {
  const t = useT();
  if (!paths.length) return null;
  const shown = paths.slice(0, FILES);
  return (
    <details className="rounded-lg border border-line px-3 py-2 text-sm">
      <summary className="cursor-pointer">{title}</summary>
      <ul className="m-0 mt-2 list-none p-0 font-mono text-xs">
        {shown.map((path) => (
          <li key={path} className="break-all">
            {path}
          </li>
        ))}
      </ul>
      {paths.length > shown.length && (
        <p className="m-0 mt-1 text-xs text-muted">
          {t("info.more", { count: paths.length - shown.length })}
        </p>
      )}
    </details>
  );
}
