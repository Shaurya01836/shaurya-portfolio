import PropTypes from "prop-types";

const VARIANT_META = {
  lesson: {
    label: "Lesson",
    borderClass: "border-l-[#CDBDFF]",
    tagClass: "text-gray-900 dark:text-[#CDBDFF]",
  },
  decision: {
    label: "Technical Decision",
    borderClass: "border-l-gray-800 dark:border-l-[#CDBDFF]",
    tagClass: "text-gray-800 dark:text-[#CDBDFF]",
  },
  incident: {
    label: "Production Incident",
    borderClass: "border-l-amber-500/80 dark:border-l-amber-400/80",
    tagClass: "text-amber-700 dark:text-amber-300",
  },
  note: {
    label: "Note",
    borderClass: "border-l-gray-400 dark:border-l-zinc-500",
    tagClass: "text-gray-600 dark:text-gray-400",
  },
};

/**
 * Minimalist developer callout box matching the portfolio's 1px border & monospace aesthetic.
 */
export const ArticleCallout = ({ type = "note", title, children }) => {
  const meta = VARIANT_META[type] || VARIANT_META.note;

  return (
    <aside
      aria-label={title || meta.label}
      className={`my-7 border border-[var(--line)] border-l-2 ${meta.borderClass} bg-[var(--surface)] px-5 py-4`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span className={`font-tech text-[10px] uppercase tracking-widest font-semibold ${meta.tagClass}`}>
          {meta.label}
        </span>
        {title && (
          <>
            <span className="text-gray-400 dark:text-zinc-600 font-tech text-[10px]">·</span>
            <span className="font-tech text-xs font-medium text-gray-900 dark:text-gray-100">
              {title}
            </span>
          </>
        )}
      </div>
      <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed [&>p]:m-0">
        {children}
      </div>
    </aside>
  );
};

ArticleCallout.propTypes = {
  type: PropTypes.oneOf(["lesson", "decision", "incident", "note"]),
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default ArticleCallout;

