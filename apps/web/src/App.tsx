import {
  createCommand,
  getFramework,
  getModule,
  installCommand,
  presets,
  runCommand,
  toProjectName,
  type Selection,
} from "@stackforge/core";
import { type RefObject, useEffect, useRef, useState } from "react";
import { ChangeSummary } from "./components/ChangeSummary";
import { CodeView } from "./components/CodeView";
import { CommandBar } from "./components/CommandBar";
import { Burst } from "./components/Burst";
import { Logo } from "./components/Logo";
import { CommandPalette } from "./components/CommandPalette";
import { ArchitectureView } from "./components/ArchitectureView";
import { CompareDialog } from "./components/CompareDialog";
import { ShareDialog } from "./components/ShareDialog";
import { FileTree } from "./components/FileTree";
import { FrameworkPicker } from "./components/FrameworkPicker";
import { GitHubDialog, type GitHubStep } from "./components/GitHubDialog";
import { HowItWorks } from "./components/HowItWorks";
import { RecentStacks } from "./components/RecentStacks";
import { RunGuideDialog } from "./components/RunGuideDialog";
import { OptionsPanel } from "./components/OptionsPanel";
import { LivePreview } from "./components/LivePreview";
import { PresetPicker } from "./components/PresetPicker";
import { WizardDialog } from "./components/WizardDialog";
import { QuickStart } from "./components/QuickStart";
import { Sky } from "./components/Sky";
import { TerminalDemo } from "./components/TerminalDemo";
import {
  browserLocale,
  LocaleProvider,
  translate,
  type Locale,
  type MessageKey,
} from "./i18n";
import { type Action, trackAction } from "./lib/analytics";
import { addRecent, readRecent } from "./lib/recent";
import { feedbackUrl } from "./lib/feedback";
import { runGuide, type RunGuide } from "./lib/runSteps";
import { architecture } from "./lib/architecture";
import { formatSize, stackSize } from "./lib/bundleSize";
import { downloadZip } from "./lib/download";
import {
  forLivePreview,
  openInStackBlitz,
  runnableProject,
} from "./lib/stackblitz";
import {
  createRepository,
  GitHubError,
  startGitHubCreate,
  takeGitHubReturn,
} from "./lib/github";
import { BrandIcon, GitHubMark, moduleIcons, UiIcon } from "./lib/icons";
import { readPref, writePref } from "./lib/storage";
import { paletteCommands } from "./lib/paletteCommands";
import { selectionFromQuery, selectionToQuery } from "./lib/url";
import { useGenerated } from "./lib/useGenerated";
import { useTheme } from "./lib/useTheme";
import {
  defaultSelection,
  pruneIncompatible,
  toggleModule,
} from "./state/selection";

const locales = ["az", "en", "ru", "tr"] as const;

// Read once, before React renders: StrictMode runs state initializers twice, and the first
// read clears the token from the address bar.
const githubReturn = takeGitHubReturn();
const githubPending =
  githubReturn && "token" in githubReturn ? githubReturn.pending : null;
// WebContainers need cross-origin isolation, which Safari and Firefox don't fully support yet;
// there "Run in browser" opens StackBlitz in a tab instead.
const canRunLive = typeof window !== "undefined" && window.crossOriginIsolated;
/**
 * Whether to start the live preview before it's asked for: only on desktop, where it can run
 * and the install it starts (tens of MB) costs little, and not with Data Saver on.
 */
/** How long the files panel must stay on screen before the preview warms up. */
const WARM_UP_AFTER_MS = 2000;
function canWarmUp(): boolean {
  const connection = (navigator as { connection?: { saveData?: boolean } })
    .connection;
  return (
    canRunLive &&
    matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
    !connection?.saveData
  );
}
/**
 * The preview's secondary actions: icons with a tooltip (the name stays for screen readers),
 * so they and the two main ones (Live, Download) fit one row and the sticky panel fits the
 * screen.
 */
const secondaryAction =
  "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-panel-2 px-2.5 py-2 text-sm font-semibold text-ink/85 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-progress disabled:opacity-50";
const secondaryLabel = "sr-only";
const themeIcon = { system: "monitor", light: "sun", dark: "moon" } as const;

export default function App() {
  const [locale, setLocale] = useState<Locale>(() =>
    readPref("locale", locales, browserLocale()),
  );
  const [theme, cycleTheme] = useTheme();
  const resolvedTheme =
    theme === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  // A shared link (?f=vue&m=pinia or ?p=<preset>) opens with that selection.
  const [selection, setSelection] = useState<Selection>(
    () =>
      selectionFromQuery(window.location.search, defaultSelection) ??
      defaultSelection,
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  // The project running in the page instead of the code view.
  const [live, setLive] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [previewView, setPreviewView] = useState<"files" | "architecture">(
    "files",
  );
  const [liveStarted, setLiveStarted] = useState(false);
  // Bumped after each download; a new key replays the confetti.
  const [celebrations, setCelebrations] = useState(0);
  const [notice, setNotice] = useState("");
  const [current, setCurrent] = useState("src/App.tsx");
  // The last module pick, summed up above the preview; framework and language changes clear it.
  const [lastPick, setLastPick] = useState<{
    added: string[];
    removed: string[];
  } | null>(null);
  const [diffSignal, setDiffSignal] = useState(0);
  // "How to run it", after a download or a new GitHub repository.
  const [guide, setGuide] = useState<RunGuide | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  // The whole "Create on GitHub" flow runs in its dialog, which reopens after GitHub's consent screen.
  // Phones show the options or the files, not one under the other (the options run ~3 screens).
  const [mobileView, setMobileView] = useState<"options" | "files">("options");
  // On phones, a bar at the bottom offers the files and the ZIP while the options are on screen.
  const [optionsInView, setOptionsInView] = useState(false);
  useEffect(() => {
    const panel = document.getElementById("configure-panel");
    if (!panel) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOptionsInView(entry?.isIntersecting ?? false),
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);
  const [githubOpen, setGithubOpen] = useState(githubReturn !== null);
  const [githubStep, setGithubStep] = useState<GitHubStep>(() => {
    if (!githubReturn) return { step: "form" };
    if ("token" in githubReturn) {
      const name = githubPending?.name ?? "";
      return {
        step: "busy",
        text: translate(
          readPref("locale", locales, browserLocale()),
          "github.busy",
          {
            name,
          },
        ),
      };
    }
    return {
      step: "form",
      error:
        githubReturn.error === "access_denied"
          ? translate(
              readPref("locale", locales, browserLocale()),
              "github.denied",
            )
          : translate(
              readPref("locale", locales, browserLocale()),
              "github.error",
              {
                error: githubReturn.error,
              },
            ),
    };
  });
  // What the dialog starts with: the repository asked for before the round trip through GitHub.
  const [githubDraft, setGithubDraft] = useState<{
    name: string | null;
    private: boolean;
  }>({
    name: githubPending?.name ?? null,
    private: githubPending?.private ?? false,
  });
  // Kept in memory only, so a retry (say, after a taken name) needs no second sign-in.
  const githubToken = useRef(
    githubReturn && "token" in githubReturn ? githubReturn.token : null,
  );
  const githubStarted = useRef(false);
  const [generation, setGeneration] = useState(0);
  // Files the user edited in the preview; they win over generated content.
  const [edits, setEdits] = useState<Map<string, string>>(
    () => new Map(githubPending?.edits ?? []),
  );
  const generated = useGenerated(selection);
  const [seen, setSeen] = useState(generated.result);

  const t = (key: MessageKey, vars?: Record<string, string | number>) =>
    translate(locale, key, vars);
  const names = (ids: string[]) =>
    ids.map((id) => getModule(id)?.name ?? id).join(", ");

  const result = generated.result;
  if (result !== seen) {
    setSeen(result);
    setGeneration((g) => g + 1);
  }
  const generatedFiles = result?.ok ? result.files : null;
  // Edits apply only to files the current selection still generates.
  const files = generatedFiles
    ? new Map(
        [...generatedFiles].map(([path, content]) => [
          path,
          edits.get(path) ?? content,
        ]),
      )
    : null;
  // The stack's measured client JavaScript (see scripts/bundle-size.ts).
  const jsSize = result?.ok
    ? stackSize(selection.framework, [
        ...selection.modules,
        ...result.autoAdded,
      ])
    : undefined;
  const edited = new Set(
    [...edits.keys()].filter((path) => generatedFiles?.has(path)),
  );
  const activePath =
    files && !files.has(current)
      ? ([...files.keys()].find((p) => /^src\/App\.\w+$/.test(p)) ??
        "package.json")
      : current;
  const projectName = toProjectName(selection.name);

  // What the last module pick did to the files, once that generation has finished.
  const before = generated.before;
  const summary =
    lastPick && before && generatedFiles && !generated.pending
      ? {
          title: [
            lastPick.added.length
              ? t("changes.addedModules", { modules: names(lastPick.added) })
              : "",
            lastPick.removed.length
              ? t("changes.removedModules", {
                  modules: names(lastPick.removed),
                })
              : "",
          ]
            .filter(Boolean)
            .join(" · "),
          added: [...generated.changed].filter((p) => !before.has(p)),
          changed: [...generated.changed].filter((p) => before.has(p)),
          removed: [...before.keys()].filter((p) => !generatedFiles.has(p))
            .length,
        }
      : null;

  const sameModules = (a: string[], b: string[]) =>
    a.length === b.length && a.every((id) => b.includes(id));
  const activePreset =
    presets.find(
      (p) =>
        p.framework === selection.framework &&
        sameModules(p.modules, selection.modules),
    )?.id ?? null;

  // The address bar always holds the current selection, so it can be shared as is.
  useEffect(() => {
    window.history.replaceState(null, "", selectionToQuery(selection));
  }, [selection]);

  /** From the command palette; the toolbar's Share dialog has its own copy button. */
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      tookStack("copy-link");
    } catch {
      // Clipboard refused (permissions): the link is still in the address bar.
    }
  };

  // `lang` drives case mapping too: uppercase "i" is "İ" in Azerbaijani, "I" in English.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // ⌘K / Ctrl+K anywhere, or "/" outside text fields, opens the command palette.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const changeLocale = (next: Locale) => {
    setLocale(next);
    writePref("locale", next);
  };

  /** A module pick from the options or the palette; remembered for the change summary. */
  // Undo and redo: earlier and undone selections. Typing the project name isn't a step.
  const past = useRef<Selection[]>([]);
  const future = useRef<Selection[]>([]);
  const [historySize, setHistorySize] = useState(0);
  // Warm the preview up behind the code, so Live opens ready: once someone starts picking, or
  // once the files panel has been on screen for a couple of seconds.
  useEffect(() => {
    if (historySize > 0 && canWarmUp()) setLiveStarted(true);
  }, [historySize]);
  useEffect(() => {
    const panel = document.getElementById("files-panel");
    if (liveStarted || !panel || !canWarmUp()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry?.isIntersecting)
        timer = setTimeout(() => setLiveStarted(true), WARM_UP_AFTER_MS);
    });
    observer.observe(panel);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [liveStarted]);
  const remember = (next: Selection) => {
    const same =
      next.framework === selection.framework &&
      next.language === selection.language &&
      next.packageManager === selection.packageManager &&
      next.modules.join() === selection.modules.join();
    if (same) return;
    past.current = [...past.current.slice(-49), selection];
    future.current = [];
    setHistorySize(past.current.length);
  };
  const step = (from: RefObject<Selection[]>, to: RefObject<Selection[]>) => {
    const target = from.current.at(-1);
    if (!target) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, selection];
    setHistorySize(past.current.length);
    setLastPick(null);
    setSelection(target);
  };
  const undo = () => step(past, future);
  const redo = () => step(future, past);

  // Stacks this browser took, shown under the presets; recorded with the analytics event.
  const [recent, setRecent] = useState<string[]>(() => readRecent());
  const tookStack = (action: Action) => {
    trackAction(action, selection);
    setRecent(addRecent(selection));
  };

  const pickModules = (next: Selection) => {
    remember(next);
    const added = next.modules.filter((m) => !selection.modules.includes(m));
    const removed = selection.modules.filter((m) => !next.modules.includes(m));
    // Only a module pick gets a summary; a name or package manager change isn't one.
    setLastPick(
      next.framework === selection.framework &&
        next.language === selection.language &&
        (added.length || removed.length)
        ? { added, removed }
        : null,
    );
    setSelection(next);
    setNotice("");
  };

  // Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z, except while typing (inputs keep their own undo).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z")
        return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onBaseChange = (next: Selection) => {
    // Another framework generates different files; earlier edits would not apply.
    if (next.framework !== selection.framework) setEdits(new Map());
    remember(next);
    setLastPick(null);
    const pruned = pruneIncompatible(next);
    setSelection(pruned.selection);
    setNotice(
      pruned.removed.length
        ? t("notice.removed", { modules: names(pruned.removed) })
        : "",
    );
  };

  const onDownload = async () => {
    if (!files) return;
    setBusy(true);
    setStatus(t("download.busy"));
    try {
      const file = await downloadZip(projectName, files);
      tookStack("download");
      setGuide(runGuide(files, selection, projectName, { kind: "zip" }));
      setCelebrations((n) => n + 1);
      setStatus(
        t("download.done", {
          file,
          install: installCommand(selection.packageManager),
          dev: runCommand(selection.packageManager, "dev"),
        }),
      );
    } catch (error) {
      setStatus(
        t("download.error", {
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  const createOnGitHub = (
    token: string,
    repo: { name: string; private: boolean },
    projectFiles: Map<string, string>,
  ) => {
    setGithubStep({
      step: "busy",
      text: t("github.busy", { name: repo.name }),
    });
    createRepository(
      token,
      {
        ...repo,
        description: `Created with pickstack: ${window.location.origin}`,
      },
      projectFiles,
    )
      .then((url) => {
        setGithubStep({ step: "done", name: repo.name, url });
        tookStack("create-on-github");
        setCelebrations((n) => n + 1);
      })
      .catch((error: unknown) => {
        setGithubStep({
          step: "form",
          error:
            error instanceof GitHubError && error.status === 422
              ? t("github.exists", { name: repo.name })
              : t("github.error", {
                  error: error instanceof Error ? error.message : String(error),
                }),
        });
      });
  };

  // Back from GitHub's consent screen: create the repository once the files are generated.
  useEffect(() => {
    if (!files || githubStarted.current || !githubToken.current) return;
    if (!githubReturn || !("token" in githubReturn)) return;
    githubStarted.current = true;
    createOnGitHub(
      githubToken.current,
      {
        name: githubPending?.name ?? projectName,
        private: githubPending?.private ?? false,
      },
      files,
    );
  });

  return (
    <LocaleProvider locale={locale}>
      <GitHubDialog
        open={githubOpen}
        state={githubStep}
        defaultName={githubDraft.name ?? projectName}
        defaultPrivate={githubDraft.private}
        onClose={() => {
          setGithubOpen(false);
          setGithubStep({ step: "form" });
          setGithubDraft({ name: null, private: false });
        }}
        onShowRun={(repo) => {
          if (!files) return;
          setGithubOpen(false);
          setGithubStep({ step: "form" });
          setGuide(
            runGuide(files, selection, repo.name, {
              kind: "clone",
              url: repo.url,
            }),
          );
        }}
        onContinue={(repo) => {
          // Signed in already (back from GitHub): create it straight away.
          if (githubToken.current && files) {
            createOnGitHub(githubToken.current, repo, files);
            return;
          }
          // Sign-in runs in Vercel functions; Vite's dev server has no /api.
          if (import.meta.env.DEV) {
            setGithubStep({ step: "form", error: t("github.devOnly") });
            return;
          }
          setGithubStep({ step: "busy", text: t("github.redirecting") });
          startGitHubCreate({ ...repo, edits: [...edits] });
        }}
      />
      <RunGuideDialog guide={guide} onClose={() => setGuide(null)} />
      <ShareDialog
        open={shareOpen}
        url={shareOpen ? window.location.href : ""}
        query={selectionToQuery(selection)}
        stack={[
          getFramework(selection.framework)?.name ?? selection.framework,
          ...selection.modules.map((id) => getModule(id)?.name ?? id),
        ].join(" + ")}
        onShared={() => tookStack("copy-link")}
        onClose={() => setShareOpen(false)}
      />
      <CompareDialog
        open={compareOpen}
        selection={selection}
        recent={recent}
        base={defaultSelection}
        onUse={(next) => {
          setCompareOpen(false);
          onBaseChange(next);
        }}
        onClose={() => setCompareOpen(false)}
      />
      <Sky />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={paletteCommands({
          selection,
          t,
          locale,
          onChange: pickModules,
          onBaseChange,
          download: () => void onDownload(),
          copyLink: () => void copyLink(),
          copyCommand: () =>
            void navigator.clipboard
              .writeText(createCommand({ ...selection, name: projectName }))
              .catch(() => undefined),
          cycleTheme,
          openWizard: () => setWizardOpen(true),
          toggleLocale: () =>
            changeLocale(
              locales[(locales.indexOf(locale) + 1) % locales.length] ?? "en",
            ),
        })}
      />
      <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="/"
            className="flex items-center gap-2.5 text-[1.05rem] font-bold tracking-[-0.03em]"
          >
            <Logo size={28} />
            {t("app.title")}
          </a>
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden cursor-pointer items-center gap-2 rounded-lg border border-line bg-panel-2 py-1 pr-1.5 pl-2.5 text-xs text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-accent sm:inline-flex"
            >
              <UiIcon name="search" size={13} />
              {t("palette.open")}
              <kbd className="rounded border border-line bg-panel px-1 font-mono text-[0.65rem]">
                ⌘K
              </kbd>
            </button>
            <div
              role="group"
              aria-label={t("settings.uiLanguage")}
              className="flex rounded-lg border border-line bg-panel-2 p-0.5"
            >
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={locale === l}
                  onClick={() => changeLocale(l)}
                  className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold text-muted uppercase transition hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-panel aria-pressed:text-ink aria-pressed:shadow-sm"
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={t("settings.theme", { theme: t(`theme.${theme}`) })}
              title={t("settings.theme", { theme: t(`theme.${theme}`) })}
              className="grid size-8 cursor-pointer place-items-center rounded-lg border border-line bg-panel-2 text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <UiIcon name={themeIcon[theme]} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-4 pt-6 pb-10 sm:px-6">
        <section className="mb-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-2.5 py-0.5 text-xs font-medium text-muted shadow-xs backdrop-blur">
              <span
                className="size-1.5 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              {t("hero.badge")}
            </p>
            <h1 className="mb-3 text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
              {t("hero.title")}{" "}
              <span className="bg-linear-to-r from-accent to-accent-2 bg-clip-text text-transparent">
                {t("hero.titleAccent")}
              </span>
            </h1>
            <p className="m-0 max-w-[60ch] text-sm text-muted sm:text-base">
              {t("app.tagline")}
            </p>
            <QuickStart initial={selection.packageManager} />
          </div>
          {/* On phones the copyable command above says the same in less space. */}
          <div className="hidden sm:block">
            <TerminalDemo
              command={createCommand({ ...selection, name: projectName })}
              output={[
                `◇ Created ${projectName}/ (${files?.size ?? 0} files)`,
                "◇ Initialized a git repository",
                `◇ Installed dependencies with ${selection.packageManager}`,
                `$ cd ${projectName} && ${runCommand(selection.packageManager, "dev")}`,
              ]}
            />
          </div>
        </section>

        <HowItWorks
          command={createCommand({ ...selection, name: projectName })}
          onStart={() =>
            document
              .getElementById("framework-heading")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        />

        <section aria-labelledby="presets-heading" className="mb-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 id="presets-heading" className="m-0 text-sm font-semibold">
              {t("preset.title")}
            </h2>
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-2.5 py-1 text-sm font-semibold text-accent transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <UiIcon name="sparkles" size={14} />
              {t("wizard.open")}
            </button>
          </div>
          <WizardDialog
            open={wizardOpen}
            selection={selection}
            onApply={(next) => {
              setWizardOpen(false);
              onBaseChange(next);
            }}
            onClose={() => setWizardOpen(false)}
          />
          <PresetPicker
            active={activePreset}
            onPick={(preset) =>
              onBaseChange({
                ...selection,
                framework: preset.framework,
                modules: preset.modules,
              })
            }
          />
          <RecentStacks
            queries={recent}
            current={selectionToQuery(selection)}
            onPick={(query) => {
              const next = selectionFromQuery(query, defaultSelection);
              if (next) onBaseChange(next);
            }}
          />
        </section>

        <section aria-labelledby="framework-heading" className="mb-5">
          <h2 id="framework-heading" className="mb-2 text-sm font-semibold">
            <span className="mr-2 text-muted">01</span>
            {t("section.framework")}
          </h2>
          <FrameworkPicker
            value={selection.framework}
            onChange={(framework) => onBaseChange({ ...selection, framework })}
          />
        </section>

        <div
          role="tablist"
          aria-label={t("mobile.tabs")}
          className="sticky top-14 z-10 -mx-4 mb-4 flex gap-1 border-b border-line/70 bg-bg/85 px-4 py-2 backdrop-blur-xl lg:hidden"
        >
          {(["options", "files"] as const).map((view) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={mobileView === view}
              aria-controls={
                view === "options" ? "configure-panel" : "files-panel"
              }
              onClick={() => {
                setMobileView(view);
                document
                  .getElementById("framework-heading")
                  ?.scrollIntoView({ block: "start" });
              }}
              className="flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors aria-selected:bg-panel aria-selected:text-ink aria-selected:shadow-sm focus-visible:outline-2 focus-visible:outline-accent"
            >
              {view === "options"
                ? t("mobile.options")
                : t("mobile.files", { count: files?.size ?? 0 })}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
          <form
            id="configure-panel"
            aria-labelledby="configure-heading"
            onSubmit={(e) => e.preventDefault()}
            className={`rounded-2xl border border-line bg-panel p-4 shadow-sm sm:p-5 ${mobileView === "files" ? "max-lg:hidden" : ""}`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="configure-heading" className="m-0 text-sm font-semibold">
                <span className="mr-2 text-muted">02</span>
                {t("section.configure")}
              </h2>
              <span className="flex items-center gap-1">
                {historySize > 0 && (
                  <button
                    type="button"
                    onClick={undo}
                    title={t("config.undoHint")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <UiIcon name="undo" size={12} />
                    {t("config.undo")}
                  </button>
                )}
                {selection.modules.length > 0 && (
                  <button
                    type="button"
                    // Clears the modules only: framework, name, language and package manager stay.
                    onClick={() => pickModules({ ...selection, modules: [] })}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <UiIcon name="close" size={12} />
                    {t("config.reset")}
                  </button>
                )}
              </span>
            </div>
            {/* What is picked, in one place: many categories start closed. */}
            {selection.modules.length > 0 && (
              <ul
                aria-label={t("config.picked")}
                className="m-0 mb-4 flex list-none flex-wrap gap-1.5 p-0"
              >
                {selection.modules.map((id) => {
                  const name = getModule(id)?.name ?? id;
                  const icon = moduleIcons[id];
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => pickModules(toggleModule(selection, id))}
                        aria-label={t("config.remove", { name })}
                        title={t("config.remove", { name })}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft py-1 pr-2 pl-2.5 text-xs font-medium text-ink transition hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        {icon && <BrandIcon icon={icon} size={12} />}
                        {name}
                        <span aria-hidden="true" className="text-muted">
                          <UiIcon name="close" size={11} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <OptionsPanel
              selection={selection}
              autoAdded={result?.ok ? result.autoAdded : []}
              onChange={pickModules}
              onBaseChange={onBaseChange}
            />
            {notice && (
              <p className="mt-5 mb-0 text-sm text-muted" role="status">
                {notice}
              </p>
            )}
            {result?.ok && result.autoAdded.length > 0 && (
              <p className="mt-5 mb-0 text-sm text-muted">
                {t("notice.autoAdded", { modules: names(result.autoAdded) })}
              </p>
            )}
            {result && !result.ok && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm"
              >
                <p className="m-0 font-semibold">{t("errors.title")}</p>
                <ul className="mt-1 mb-0 pl-5">
                  {result.errors.map((e) => (
                    <li key={e.message}>{e.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </form>

          <section
            id="files-panel"
            aria-label={t("preview.label")}
            aria-busy={generated.pending}
            className={`overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)] lg:sticky lg:top-18 ${mobileView === "options" ? "max-lg:hidden" : ""}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="size-3 rounded-full bg-[#ff5f57]" />
                  <span className="size-3 rounded-full bg-[#febc2e]" />
                  <span className="size-3 rounded-full bg-[#28c840]" />
                </span>
                <span className="truncate font-mono text-sm font-medium">
                  {projectName}/
                </span>
                {files && (
                  <span className="rounded-md bg-panel-2 px-2 py-0.5 text-xs text-muted lg:max-xl:hidden">
                    {t("preview.files", { count: files.size })}
                  </span>
                )}
                {jsSize !== undefined && (
                  <span
                    title={t("size.hint")}
                    className="cursor-help rounded-md bg-panel-2 px-2 py-0.5 text-xs whitespace-nowrap text-muted lg:max-xl:hidden"
                  >
                    {t("size.badge", { size: formatSize(jsSize, locale) })}
                    <span className="sr-only">. {t("size.hint")}</span>
                  </span>
                )}
              </div>
              <span className="flex flex-wrap items-center gap-2">
                {canRunLive && (
                  <button
                    type="button"
                    aria-pressed={live}
                    disabled={!files}
                    title={
                      files && !files.has("package.json")
                        ? `${t("live.hint")} ${t("stackblitz.webOnly")}`
                        : t("live.hint")
                    }
                    onClick={() => {
                      if (!live) {
                        tookStack("live-preview");
                        setLiveStarted(true);
                      }
                      setLive(!live);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 py-2 text-sm font-semibold text-ink/85 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2 rounded-full ${live ? "animate-pulse bg-emerald-500" : "bg-muted/60"}`}
                    />
                    {t("live.button")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  title={t("compare.button")}
                  className={secondaryAction}
                >
                  <UiIcon name="columns" />
                  <span className={secondaryLabel}>{t("compare.button")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  title={t("shareCard.title")}
                  className={secondaryAction}
                >
                  <UiIcon name="link" />
                  <span className={secondaryLabel}>{t("shareCard.title")}</span>
                </button>
                <button
                  type="button"
                  disabled={!files || busy}
                  title={
                    files && !files.has("package.json")
                      ? `${t("stackblitz.button")}. ${t("stackblitz.webOnly")}`
                      : t("stackblitz.button")
                  }
                  onClick={() => {
                    if (!files) return;
                    // The tab opens first: pop-up blockers only allow it straight from the click.
                    openInStackBlitz(
                      projectName,
                      runnableProject(files, activePath),
                    );
                    tookStack("run-in-browser");
                  }}
                  className={secondaryAction}
                >
                  <UiIcon name="play" />
                  <span className={secondaryLabel}>
                    {t("stackblitz.button")}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!files || busy}
                  onClick={() => setGithubOpen(true)}
                  title={t("github.button")}
                  className={secondaryAction}
                >
                  <GitHubMark />
                  <span className={secondaryLabel}>{t("github.button")}</span>
                </button>
                <button
                  type="button"
                  disabled={!files || busy}
                  onClick={onDownload}
                  aria-label={t("download.button")}
                  title={t("download.button")}
                  className="relative inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-bg shadow-sm transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-progress disabled:opacity-50"
                >
                  <UiIcon name="download" />
                  {/* Short where the preview column is narrow, so its actions keep one row. */}
                  <span className="lg:max-xl:hidden">
                    {t("download.button")}
                  </span>
                  <span className="hidden lg:max-xl:inline">
                    {t("download.short")}
                  </span>
                  {celebrations > 0 && <Burst key={celebrations} />}
                </button>
              </span>
            </div>

            {summary && (
              <ChangeSummary
                {...summary}
                onOpen={(path) => {
                  setCurrent(path);
                  setDiffSignal((n) => n + 1);
                }}
                onClose={() => setLastPick(null)}
              />
            )}
            <div
              role="tablist"
              aria-label={t("arch.views")}
              className="flex gap-1 border-b border-line px-3 py-1"
            >
              {(["files", "architecture"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  role="tab"
                  aria-selected={!live && previewView === view}
                  onClick={() => {
                    setLive(false);
                    setPreviewView(view);
                  }}
                  className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold text-muted transition-colors hover:text-ink aria-selected:bg-panel-2 aria-selected:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {view === "files" ? t("arch.files") : t("arch.title")}
                </button>
              ))}
            </div>
            {/* Once started, the preview stays mounted (hidden behind the code) and keeps up
                with the picks, so showing it again is instant. */}
            <div className="relative">
              {files && liveStarted && (
                // Warming up it sits transparent over the code instead of display:none, which
                // Chrome throttles in cross-origin frames (the install crawled while hidden).
                <div
                  aria-hidden={!live}
                  inert={!live}
                  className={
                    live
                      ? undefined
                      : "pointer-events-none absolute inset-0 opacity-0"
                  }
                >
                  <LivePreview
                    visible={live}
                    name={projectName}
                    project={forLivePreview(runnableProject(files, activePath))}
                    theme={resolvedTheme}
                    title={t("live.frame", { name: projectName })}
                  />
                </div>
              )}
              {files && live ? null : files &&
                previewView === "architecture" ? (
                <ArchitectureView
                  arch={architecture(selection, [
                    ...selection.modules,
                    ...(result?.ok ? result.autoAdded : []),
                  ])}
                  className="h-[min(68vh,640px)] lg:h-[calc(100dvh-18.25rem)]"
                />
              ) : files ? (
                <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
                  <FileTree
                    paths={[...files.keys()]}
                    current={activePath}
                    changed={generated.changed}
                    edited={edited}
                    generation={generation}
                    label={t("preview.tree")}
                    editedLabel={t("preview.edited")}
                    onSelect={setCurrent}
                  />
                  <CodeView
                    path={activePath}
                    code={files.get(activePath) ?? ""}
                    edited={edited.has(activePath)}
                    diffSignal={diffSignal}
                    before={
                      generated.before && generated.changed.has(activePath)
                        ? (generated.before.get(activePath) ?? null)
                        : undefined
                    }
                    onEdit={(code) =>
                      setEdits((prev) => {
                        const next = new Map(prev);
                        // Editing back to the generated text is no edit at all.
                        if (code === generatedFiles?.get(activePath))
                          next.delete(activePath);
                        else next.set(activePath, code);
                        return next;
                      })
                    }
                    onReset={() =>
                      setEdits((prev) => {
                        const next = new Map(prev);
                        next.delete(activePath);
                        return next;
                      })
                    }
                  />
                </div>
              ) : (
                <p className="m-0 h-[min(68vh,640px)] p-6 text-muted lg:h-[calc(100dvh-18.25rem)]">
                  {t("preview.generating")}
                </p>
              )}
            </div>

            {result?.ok && (
              <CommandBar
                command={createCommand({ ...selection, name: projectName })}
                hasEdits={edited.size > 0}
                onCopy={() => tookStack("copy-command")}
              />
            )}

            <p
              className="m-0 border-t border-line px-4 py-2.5 text-xs text-muted"
              role="status"
              aria-live="polite"
            >
              {status ?? t("download.hint")}
            </p>
          </section>
        </div>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm text-muted">
          <span>{t("footer.tagline")}</span>
          <nav className="flex flex-wrap gap-4">
            <a
              className="hover:text-ink"
              href={feedbackUrl(window.location.href)}
              target="_blank"
              rel="noreferrer"
            >
              {t("footer.feedback")}
            </a>
            <a className="hover:text-ink" href="/stacks/">
              {t("footer.templates")}
            </a>
            <a
              className="hover:text-ink"
              href="https://www.npmjs.com/package/create-pickstack"
            >
              npm
            </a>
            <a
              className="hover:text-ink"
              href="https://github.com/kamranheyderli/pickstack"
            >
              GitHub
            </a>
          </nav>
        </footer>
        {/* Room for the bar below, so it never covers the end of the page. */}
        {mobileView === "options" && (
          <div aria-hidden="true" className="h-16 lg:hidden" />
        )}
        {mobileView === "options" && optionsInView && files && (
          <>
            <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-line/70 bg-bg/90 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
              <span className="min-w-0 flex-1 truncate text-sm text-muted">
                {t("mobile.picked", { count: selection.modules.length })}
                {" · "}
                {t("preview.files", { count: files.size })}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileView("files");
                  document
                    .getElementById("framework-heading")
                    ?.scrollIntoView({ block: "start" });
                }}
                className="cursor-pointer rounded-lg border border-line bg-panel-2 px-3 py-2 text-sm font-semibold text-ink/85 focus-visible:outline-2 focus-visible:outline-accent"
              >
                {t("mobile.viewFiles")}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onDownload}
                aria-label={t("download.button")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-progress disabled:opacity-50"
              >
                <UiIcon name="download" />
                {t("download.short")}
              </button>
            </div>
          </>
        )}
      </main>
    </LocaleProvider>
  );
}
