import { useLocale, useT } from "../i18n";
import { UiIcon } from "../lib/icons";
import { useCountUp } from "../lib/useCountUp";

const CI_RUNS = "https://github.com/kamranheyderli/pickstack/actions";

/**
 * Why "tested" is more than a word: what CI builds on every change and every night, and how
 * the versions stay current, with links to the runs and the version list.
 */
export function ProofStrip() {
  const t = useT();
  const locale = useLocale();
  const [ref, tested] = useCountUp<HTMLElement>(__TESTED_STACKS__);
  const count = new Intl.NumberFormat(locale).format(tested);
  const points = [
    t("proof.everyChange", { count }),
    t("proof.nightly"),
    t("proof.versions"),
  ];
  return (
    <section
      ref={ref}
      aria-label={t("proof.label")}
      className="mb-8 flex flex-col gap-2 rounded-2xl border border-line bg-panel/60 px-4 py-3 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5"
    >
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 sm:flex-row sm:flex-wrap sm:gap-x-5">
        {points.map((point, index) => (
          <li key={index} className="flex items-start gap-1.5 text-ink/85">
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-success">
              <UiIcon name="check" size={14} />
            </span>
            {point}
          </li>
        ))}
      </ul>
      <span className="flex gap-4 font-medium sm:ml-auto">
        <a href="/versions/" className="text-accent hover:underline">
          {t("proof.versionsLink")}
        </a>
        <a
          href={CI_RUNS}
          target="_blank"
          rel="noreferrer"
          className="text-accent hover:underline"
        >
          {t("proof.runsLink")}
        </a>
      </span>
    </section>
  );
}
