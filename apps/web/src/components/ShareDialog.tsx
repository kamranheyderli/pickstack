import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import { UiIcon } from "../lib/icons";

interface ShareDialogProps {
  open: boolean;
  /** The stack's share link (the address bar holds the selection). */
  url: string;
  /** The selection as a share-link query, e.g. "?f=react&m=tailwind". */
  query: string;
  /** "React + Tailwind CSS + Zustand", for the post text and the file name. */
  stack: string;
  /** Called once the link is copied or the stack is shared some other way. */
  onShared: () => void;
  onClose: () => void;
}

const action =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-panel-2 px-3 py-2 text-sm font-semibold text-ink/85 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

/**
 * Shares the stack: its card (the same 1200×630 image link previews show, from /api/og), the
 * link, a PNG of the card, and posts to X or LinkedIn. Phones also get the system share sheet.
 */
export function ShareDialog({
  open,
  url,
  query,
  stack,
  onShared,
  onClose,
}: ShareDialogProps) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  // The card comes from a serverless function, which a plain `vite` dev server doesn't run.
  const [imageFailed, setImageFailed] = useState(false);
  const image = `/api/og${query}`;
  const text = t("shareCard.post", { stack });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    if (open) {
      setCopied(false);
      setImageFailed(false);
    }
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onShared();
    } catch {
      setCopied(false);
    }
  };

  const download = async () => {
    const response = await fetch(image);
    if (!response.ok) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = `${stack.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.click();
    URL.revokeObjectURL(link.href);
    onShared();
  };

  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  const nativeShare = async () => {
    try {
      await navigator.share({ title: "pickstack", text, url });
      onShared();
    } catch {
      // Dismissed: nothing to do.
    }
  };

  const post = (href: string) => {
    window.open(href, "_blank", "noopener,noreferrer");
    onShared();
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="share-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-2xl outline-none backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-2">
          <UiIcon name="link" size={18} />
          <h2 id="share-title" className="m-0 text-base font-semibold">
            {t("shareCard.title")}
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

        {open && !imageFailed && (
          <img
            src={image}
            alt={t("shareCard.alt", { stack })}
            width={1200}
            height={630}
            onError={() => setImageFailed(true)}
            className="block aspect-[1200/630] h-auto w-full rounded-xl border border-line bg-panel-2"
          />
        )}

        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-panel-2 py-1 pr-1 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted">
            {url}
          </span>
          <button type="button" onClick={copy} className={action}>
            <UiIcon name={copied ? "check" : "copy"} />
            <span aria-live="polite">
              {copied ? t("share.copied") : t("share.button")}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={download}
            disabled={imageFailed}
            className={action}
          >
            <UiIcon name="download" />
            PNG
          </button>
          <button
            type="button"
            onClick={() =>
              post(
                `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
              )
            }
            className={action}
          >
            X
          </button>
          <button
            type="button"
            onClick={() =>
              post(
                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
              )
            }
            className={action}
          >
            LinkedIn
          </button>
          {canShare && (
            <button type="button" onClick={nativeShare} className={action}>
              {t("shareCard.more")}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
