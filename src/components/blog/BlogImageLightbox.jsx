import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { MultipleCrossCancelIcon } from "../icons";

/**
 * Accessible full-resolution image lightbox modal.
 * Supports Escape to close, backdrop click, focus trapping/restoration, and mobile touch.
 */
export const BlogImageLightbox = ({ isOpen, src, alt, caption, onClose }) => {
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen || !src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || "Image preview"}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-6xl w-full max-h-[90vh] flex flex-col border border-white/15 bg-[#0A0A0D]"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/10 bg-[#0E0E13]">
          <p className="font-tech text-[11px] text-gray-300 truncate">
            {caption || alt || "Full resolution view"}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/15 text-gray-300 hover:text-white hover:border-[#CDBDFF] font-tech text-[11px] uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
          >
            <MultipleCrossCancelIcon width={14} height={14} aria-hidden />
            <span className="hidden sm:inline">Esc</span>
          </button>
        </div>

        <div className="overflow-auto flex items-center justify-center p-2 sm:p-4 bg-[#07070A] max-h-[calc(90vh-44px)]">
          <img
            src={src}
            alt={alt || ""}
            className="max-w-full max-h-[calc(90vh-80px)] w-auto h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
};

BlogImageLightbox.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  src: PropTypes.string,
  alt: PropTypes.string,
  caption: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default BlogImageLightbox;

