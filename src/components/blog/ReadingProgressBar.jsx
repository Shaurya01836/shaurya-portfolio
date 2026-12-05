import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

/**
 * Minimal, zero-rerender reading progress indicator scoped to an article element.
 * Uses requestAnimationFrame and direct DOM transform updates.
 */
export const ReadingProgressBar = ({ targetRef }) => {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const target = targetRef?.current;
      if (!target || !barRef.current) return;

      const rect = target.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const scrollY = window.scrollY || window.pageYOffset;

      const articleTop = rect.top + scrollY;
      const articleHeight = target.offsetHeight;
      const scrollableDistance = Math.max(1, articleHeight - windowHeight * 0.7);
      const progressed = scrollY - articleTop + windowHeight * 0.15;
      const ratio = Math.min(1, Math.max(0, progressed / scrollableDistance));

      barRef.current.style.transform = `scaleX(${ratio})`;
      barRef.current.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined" && targetRef?.current) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(targetRef.current);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [targetRef]);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent"
      aria-hidden="false"
    >
      <div
        ref={barRef}
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        style={{ transform: "scaleX(0)" }}
        className="w-full h-full bg-[#CDBDFF] origin-left will-change-transform"
      />
    </div>
  );
};

ReadingProgressBar.propTypes = {
  targetRef: PropTypes.shape({
    current: PropTypes.instanceOf(Element),
  }).isRequired,
};

export default ReadingProgressBar;

