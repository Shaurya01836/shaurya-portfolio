import PropTypes from "prop-types";

/**
 * Minimal bordered grid displaying measurable project highlights,
 * each paired with its own measurement period/context.
 */
export const ProjectHighlights = ({ items = [], title = "Project Highlights" }) => {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="my-8 border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="px-4 py-2.5 border-b border-[var(--line)] bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between">
        <span className="font-tech text-[11px] uppercase tracking-widest text-gray-600 dark:text-[#71717A]">
          {title}
        </span>
        <span className="font-tech text-[10px] uppercase tracking-wider text-gray-500 dark:text-[#71717A]">
          Verified Milestones
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-[var(--line)]">
        {items.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="p-4 sm:p-5 bg-[var(--surface)] flex flex-col justify-between gap-2"
          >
            <div>
              <div className="text-xl sm:text-2xl font-semibold tracking-tight text-gray-900 dark:text-[#F4F4F5] font-tech">
                {item.value}
              </div>
              <div className="mt-1 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-snug">
                {item.label}
              </div>
            </div>
            {item.period && (
              <div className="pt-2 border-t border-[var(--line)] font-tech text-[10px] uppercase tracking-wider text-gray-500 dark:text-[#71717A]">
                {item.period}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

ProjectHighlights.propTypes = {
  title: PropTypes.string,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      period: PropTypes.string,
    })
  ),
};

export default ProjectHighlights;

