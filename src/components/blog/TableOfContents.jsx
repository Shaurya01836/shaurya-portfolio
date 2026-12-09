import { playClickSound } from "../../utils/sound";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ChevronDown } from "lucide-react";
import { useLenis } from "lenis/react";

const STICKY_NAV_OFFSET = 96;

/**
 * Scroll smoothly to a heading element while accounting for the sticky navbar
 * and active Lenis smooth-scroll instance.
 */
function scrollToHeading(id, lenis) {
  const el = document.getElementById(id);
  if (!el) return;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (lenis && typeof lenis.scrollTo === "function") {
    const yBefore =
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    lenis.scrollTo(el, {
      offset: -STICKY_NAV_OFFSET,
      immediate: prefersReducedMotion,
      force: true,
    });
    setTimeout(() => {
      const yAfter =
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      if (Math.abs(yAfter - yBefore) < 2) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }, 60);
  } else {
    el.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, "", `#${id}`);
  }
}

export const TableOfContents = ({ headings = [], variant = "desktop" }) => {
  const [activeId, setActiveId] = useState(() => headings[0]?.id || "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const lenis = useLenis();

  // Sync active section using IntersectionObserver
  useEffect(() => {
    if (!headings.length) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter(Boolean);

    if (!elements.length) return;

    const visibleMap = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target.id, entry.isIntersecting);
        }
        const firstVisible = headings.find((h) => visibleMap.get(h.id));
        if (firstVisible) {
          setActiveId(firstVisible.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: [0, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [headings]);

  // Support direct navigation via URL fragment on mount
  useEffect(() => {
    if (variant !== "desktop") return;
    const hash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
    if (!hash) return;
    const exists = headings.some((h) => h.id === hash);
    if (!exists) return;

    const timer = setTimeout(() => {
      scrollToHeading(hash, lenis);
      setActiveId(hash);
    }, 120);

    return () => clearTimeout(timer);
  }, [headings, variant, lenis]);

  if (!headings || headings.length < 3) {
    return null;
  }

  const handleItemClick = (e, id) => {
    playClickSound();
    e.preventDefault();
    scrollToHeading(id, lenis);
    setActiveId(id);
    if (variant === "mobile") {
      setMobileOpen(false);
    }
  };

  if (variant === "mobile") {
    return (
      <nav
        aria-label="Table of contents"
        className="lg:hidden border border-[var(--line)] bg-[var(--surface)]"
      >
        <button
          type="button"
          onClick={() => { playClickSound(); setMobileOpen((prev) => !prev); }}
          aria-expanded={mobileOpen}
          className="w-full flex items-center justify-between px-4 py-3 font-tech text-xs uppercase tracking-wider text-gray-800 dark:text-gray-200 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
        >
          <span>On this page ({headings.length})</span>
          <ChevronDown
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              mobileOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <ul className="border-t border-[var(--line)] px-4 py-3 space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
            {headings.map((h) => {
              const isActive = activeId === h.id;
              return (
                <li key={h.id} className={h.level === 3 ? "pl-3.5" : ""}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => handleItemClick(e, h.id)}
                    className={`block py-0.5 text-xs leading-snug transition-colors ${
                      isActive
                        ? "text-black dark:text-[#CDBDFF] font-medium"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    {h.text}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    );
  }

  return (
    <aside
      aria-label="Table of contents"
      className="hidden lg:block relative z-10 float-right w-64 ml-8 mb-6 border border-[var(--line)] bg-[var(--surface)] p-4"
    >
      <p className="font-tech text-[10px] uppercase tracking-widest text-gray-500 dark:text-[#71717A] mb-3 pb-2 border-b border-[var(--line)]">
        On this page
      </p>
      <nav>
        <ul className="space-y-2">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                <a
                  href={`#${h.id}`}
                  onClick={(e) => handleItemClick(e, h.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`block text-xs leading-snug transition-colors border-l-2 pl-2.5 py-0.5 ${
                    isActive
                      ? "border-[#CDBDFF] text-gray-950 dark:text-[#CDBDFF] font-medium"
                      : "border-transparent text-gray-500 dark:text-[#71717A] hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
                >
                  {h.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

TableOfContents.propTypes = {
  headings: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      text: PropTypes.string.isRequired,
      level: PropTypes.number.isRequired,
    })
  ),
  variant: PropTypes.oneOf(["desktop", "mobile"]),
};

export default TableOfContents;

