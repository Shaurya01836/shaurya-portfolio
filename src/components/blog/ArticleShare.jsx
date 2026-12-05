import { useState } from "react";
import PropTypes from "prop-types";
import { Share2 } from "lucide-react";
import {
  CopyIcon,
  CheckTickCircleIcon,
  XComIcon,
  LinkedinIcon,
} from "../icons";
import { playCopySuccessChime, playClickSound } from "../../utils/sound";

/**
 * Minimal article sharing controls: Copy Link, X, LinkedIn, and native Web Share API.
 */
export const ArticleShare = ({ url, title, compact = false }) => {
  const [copied, setCopied] = useState(false);

  const canonicalUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(title || "");

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      playCopySuccessChime();
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy article link:", err);
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    playClickSound();
    try {
      await navigator.share({
        title: title || document.title,
        url: canonicalUrl,
      });
    } catch (err) {
      // Ignore user-cancelled share sheet
      if (err?.name !== "AbortError") {
        console.error("Native share failed:", err);
      }
    }
  };

  const btnBase =
    "inline-flex items-center justify-center gap-1.5 border border-[var(--line)] bg-[var(--surface)] text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-[#CDBDFF] hover:border-gray-400 dark:hover:border-white/30 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF] font-tech text-[11px] uppercase tracking-wider";

  const sizeClass = compact ? "px-2.5 py-1.5" : "px-3 py-1.5";

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Share article">
      <button
        type="button"
        onClick={handleCopyLink}
        aria-label={copied ? "Article link copied" : "Copy article link"}
        className={`${btnBase} ${sizeClass}`}
      >
        {copied ? (
          <>
            <CheckTickCircleIcon width={14} height={14} className="text-emerald-500" aria-hidden />
            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <CopyIcon width={14} height={14} aria-hidden />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={playClickSound}
        aria-label="Share article on X"
        className={`${btnBase} px-2.5 py-1.5`}
      >
        <XComIcon width={14} height={14} aria-hidden />
        <span className="sr-only sm:not-sr-only">X</span>
      </a>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={playClickSound}
        aria-label="Share article on LinkedIn"
        className={`${btnBase} px-2.5 py-1.5`}
      >
        <LinkedinIcon width={14} height={14} aria-hidden />
        <span className="sr-only sm:not-sr-only">LinkedIn</span>
      </a>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          aria-label="Share article using system share dialog"
          className={`${btnBase} px-2.5 py-1.5`}
        >
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Share</span>
        </button>
      )}
    </div>
  );
};

ArticleShare.propTypes = {
  url: PropTypes.string,
  title: PropTypes.string.isRequired,
  compact: PropTypes.bool,
};

export default ArticleShare;

