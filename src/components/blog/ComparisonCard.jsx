import PropTypes from "prop-types";

/**
 * Reusable before-and-after performance comparison block with lightweight
 * CSS bar visualization and explicit measurement context.
 */
export const ComparisonCard = ({
  title = "Benchmark Comparison",
  beforeLabel = "Before",
  beforeValue,
  beforeDisplay,
  afterLabel = "After",
  afterValue,
  afterDisplay,
  improvementLabel,
  savedLabel,
  context,
  note,
}) => {
  if (typeof beforeValue !== "number" || typeof afterValue !== "number") return null;

  const maxVal = Math.max(beforeValue, afterValue, 1);
  const beforePct = Math.round((beforeValue / maxVal) * 100);
  const afterPct = Math.round((afterValue / maxVal) * 100);

  return (
    <section
      aria-label={title}
      className="my-8 border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="px-4 py-2.5 border-b border-[var(--line)] bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2">
        <span className="font-tech text-[11px] uppercase tracking-widest text-gray-600 dark:text-[#71717A]">
          {title}
        </span>
        {improvementLabel && (
          <span className="font-tech text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 border border-[#CDBDFF]/50 bg-[#CDBDFF]/15 text-gray-900 dark:text-[#CDBDFF]">
            {improvementLabel}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        {context && (
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed m-0">
            {context}
          </p>
        )}

        <div className="space-y-4">
          {/* Before bar */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4 font-tech text-xs">
              <span className="text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                {beforeLabel}
              </span>
              <span className="text-gray-900 dark:text-gray-100 font-semibold">
                {beforeDisplay || beforeValue.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2.5 bg-black/[0.05] dark:bg-white/[0.06] border border-[var(--line)] overflow-hidden">
              <div
                className="h-full bg-gray-400 dark:bg-zinc-600"
                style={{ width: `${beforePct}%` }}
              />
            </div>
          </div>

          {/* After bar */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4 font-tech text-xs">
              <span className="text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                {afterLabel}
              </span>
              <span className="text-gray-900 dark:text-[#CDBDFF] font-semibold">
                {afterDisplay || afterValue.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2.5 bg-black/[0.05] dark:bg-white/[0.06] border border-[var(--line)] overflow-hidden">
              <div
                className="h-full bg-[#CDBDFF]"
                style={{ width: `${afterPct}%` }}
              />
            </div>
          </div>
        </div>

        {(savedLabel || note) && (
          <div className="pt-3 border-t border-[var(--line)] flex flex-col gap-1.5">
            {savedLabel && (
              <div className="font-tech text-xs text-gray-800 dark:text-gray-200">
                {savedLabel}
              </div>
            )}
            {note && (
              <p className="text-xs text-gray-500 dark:text-[#71717A] leading-relaxed m-0">
                {note}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

ComparisonCard.propTypes = {
  title: PropTypes.string,
  beforeLabel: PropTypes.string,
  beforeValue: PropTypes.number.isRequired,
  beforeDisplay: PropTypes.string,
  afterLabel: PropTypes.string,
  afterValue: PropTypes.number.isRequired,
  afterDisplay: PropTypes.string,
  improvementLabel: PropTypes.string,
  savedLabel: PropTypes.string,
  context: PropTypes.string,
  note: PropTypes.string,
};

export default ComparisonCard;

