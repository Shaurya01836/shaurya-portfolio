import PropTypes from "prop-types";
import { TechImage } from "./TechImage";
import { Link } from "react-router-dom";
import { ExternalLinkSquareIcon, GithubIcon } from "./icons";

function Cards({
  title,
  description,
  techStack = [],
  liveDemo,
  githubUrl,
  to,
  image,
  className = "",
  onClick,
  ariaLabel,
  metricStrip,
  metaLine,
  categoryBadge,
}) {
  const CardBody = () => (
    <>
      {/* Image Preview Container with 1px bottom border (only if image exists) */}
      {image && (
        <div className="w-full h-44 sm:h-52 overflow-hidden relative bg-black/[0.04] dark:bg-white/[0.02] border-b border-[var(--line)]">
          <TechImage
            src={image}
            alt={`${title} preview`}
            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-[1.01]"
          />
        </div>
      )}

      {/* Optional Highlight Strip */}
      {metricStrip && (
        <div className="px-4 sm:px-5 py-2 border-b border-[var(--line)] bg-black/[0.03] dark:bg-white/[0.02] flex items-center justify-between font-tech text-[10px] tracking-wider uppercase">
          <span className="text-[#CDBDFF] font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 animate-pulse shrink-0" aria-hidden="true" />
            <span>{metricStrip.left}</span>
          </span>
          {metricStrip.right && (
            <span className="text-gray-500 dark:text-gray-400 font-medium">
              {metricStrip.right}
            </span>
          )}
        </div>
      )}

      {/* Content Container */}
      <div className="flex flex-col flex-grow p-5 sm:p-6 gap-2.5 text-left">
        {metaLine && (
          <div className="font-tech text-[10px] uppercase tracking-wider text-gray-500 dark:text-[#71717A] truncate">
            {metaLine}
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <h3
            className={`text-base sm:text-lg font-semibold tracking-tight text-gray-900 dark:text-[#F4F4F5] group-hover:text-black dark:group-hover:text-white transition-colors ${
              metaLine ? "line-clamp-2 leading-snug" : "line-clamp-1"
            }`}
          >
            {title}
          </h3>

          {/* Direct Links */}
          {(liveDemo || githubUrl) && (
            <div
              className="flex items-center gap-1.5 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${title} source on GitHub`}
                  className="p-1 text-gray-400 hover:text-black dark:hover:text-[#CDBDFF] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
                >
                  <GithubIcon width={16} height={16} aria-hidden />
                </a>
              )}
              {liveDemo && (
                <a
                  href={liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${title} live demo`}
                  className="p-1 text-gray-400 hover:text-black dark:hover:text-[#CDBDFF] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
                >
                  <ExternalLinkSquareIcon width={16} height={16} aria-hidden />
                </a>
              )}
            </div>
          )}
        </div>

        {description && description.trim() && (
          <p className="text-xs sm:text-sm text-gray-600 dark:text-[#71717A] line-clamp-2 leading-relaxed flex-grow font-normal">
            {description}
          </p>
        )}

        {/* Square Tech Chips with 1px border (only non-empty tags) */}
        {(categoryBadge || (techStack && techStack.filter((t) => t && String(t).trim().length > 0).length > 0)) && (
          <div className="flex flex-wrap gap-1.5 pt-2 mt-auto">
            {categoryBadge && (
              <span className="font-tech text-[10px] px-2 py-0.5 rounded-none bg-[#CDBDFF]/10 text-gray-900 dark:text-[#CDBDFF] border border-[#CDBDFF]/30 uppercase tracking-wider">
                {categoryBadge}
              </span>
            )}
            {techStack
              .filter((t) => t && String(t).trim().length > 0)
              .slice(0, categoryBadge ? 2 : 4)
              .map((tech, i) => (
                <span
                  key={i}
                  className="font-tech text-[10px] sm:text-[11px] px-2 py-0.5 rounded-none bg-black/[0.02] dark:bg-white/[0.03] text-gray-600 dark:text-[#71717A] border border-[var(--line)] uppercase tracking-wider"
                >
                  {tech}
                </span>
              ))}
          </div>
        )}
      </div>
    </>
  );

  const containerClasses = `group relative flex flex-col rounded-none border border-[var(--line)] bg-[var(--surface)] overflow-hidden transition-colors duration-150 hover:border-gray-400 dark:hover:border-white/30 hover:bg-black/[0.015] dark:hover:bg-white/[0.015] ${className}`;

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        data-cursor="READ ↗"
        aria-label={ariaLabel || `View ${title}`}
        className={`${containerClasses} block w-full h-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]`}
      >
        <CardBody />
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-cursor="EXPLORE ↗"
        aria-label={ariaLabel || `Open details for ${title}`}
        className={`${containerClasses} text-left w-full h-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]`}
      >
        <CardBody />
      </button>
    );
  }

  return (
    <div className={containerClasses} data-cursor="EXPLORE ↗">
      <CardBody />
    </div>
  );
}

Cards.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  techStack: PropTypes.arrayOf(PropTypes.string),
  liveDemo: PropTypes.string,
  githubUrl: PropTypes.string,
  to: PropTypes.string,
  image: PropTypes.string.isRequired,
  className: PropTypes.string,
  onClick: PropTypes.func,
  ariaLabel: PropTypes.string,
  metricStrip: PropTypes.shape({
    left: PropTypes.node.isRequired,
    right: PropTypes.node,
  }),
  metaLine: PropTypes.string,
  categoryBadge: PropTypes.string,
};

export default Cards;
