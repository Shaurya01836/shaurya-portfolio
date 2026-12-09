import { playPopSound, playCloseSound } from "../../utils/sound";
import { useState } from "react";
import PropTypes from "prop-types";
import { Maximize2 } from "lucide-react";
import BlogImageLightbox from "./BlogImageLightbox";

/**
 * Reusable technical article figure with optional caption, explicit aspect ratio
 * support, lazy loading for below-the-fold images, and click-to-expand lightbox.
 */
export const ArticleFigure = ({
  src,
  alt = "",
  caption = "",
  priority = false,
  aspectRatio,
  width,
  height,
  className = "",
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!src) return null;

  const displayCaption = caption || "";

  return (
    <>
      <figure className={`my-8 ${className}`}>
        <div className="relative group border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          <button
            type="button"
            onClick={() => { playPopSound(); setLightboxOpen(true); }}
            aria-label={`Expand image: ${alt || displayCaption || "article screenshot"}`}
            className="block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
          >
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={priority ? "eager" : "lazy"}
              decoding={priority ? "sync" : "async"}
              style={aspectRatio ? { aspectRatio } : undefined}
              className="w-full h-auto block object-contain bg-black/[0.02] dark:bg-white/[0.02]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--line)] bg-[var(--bg-primary)]/90 backdrop-blur-sm font-tech text-[10px] uppercase tracking-wider text-gray-700 dark:text-gray-200 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Expand</span>
            </span>
          </button>
        </div>

        {displayCaption && (
          <figcaption className="mt-2.5 font-tech text-xs text-gray-500 dark:text-[#71717A] leading-relaxed">
            {displayCaption}
          </figcaption>
        )}
      </figure>

      <BlogImageLightbox
        isOpen={lightboxOpen}
        src={src}
        alt={alt}
        caption={displayCaption}
        onClose={() => { playCloseSound(); setLightboxOpen(false); }}
      />
    </>
  );
};

ArticleFigure.propTypes = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string,
  caption: PropTypes.string,
  priority: PropTypes.bool,
  aspectRatio: PropTypes.string,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
};

export default ArticleFigure;

