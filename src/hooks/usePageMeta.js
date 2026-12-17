import { useEffect } from "react";

const SITE_URL = "https://www.ershaurya.dev";
const DEFAULT_TITLE =
  "Shaurya Upadhyay (ershaurya) | Software Engineer & Developer Portfolio";
const DEFAULT_DESCRIPTION =
  "Official portfolio of Shaurya Upadhyay (ershaurya), Software Engineer & Full Stack Developer building scalable systems with React.js & Java. Explore projects, code, and technical achievements at ershaurya.dev.";

function setMeta(attrName, attrValue, content) {
  if (typeof document === "undefined" || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function usePageMeta({ title, description, path }) {
  useEffect(() => {
    const fullUrl = `${SITE_URL}${path || "/"}`;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", fullUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:url", fullUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    const prevCanonical = canonical ? canonical.getAttribute("href") : `${SITE_URL}/`;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", fullUrl);

    return () => {
      document.title = DEFAULT_TITLE;
      setMeta("name", "description", DEFAULT_DESCRIPTION);
      setMeta("property", "og:title", DEFAULT_TITLE);
      setMeta("property", "og:description", DEFAULT_DESCRIPTION);
      setMeta("property", "og:url", `${SITE_URL}/`);
      setMeta("name", "twitter:title", DEFAULT_TITLE);
      setMeta("name", "twitter:description", DEFAULT_DESCRIPTION);
      setMeta("name", "twitter:url", `${SITE_URL}/`);
      if (canonical) {
        canonical.setAttribute("href", prevCanonical || `${SITE_URL}/`);
      }
    };
  }, [title, description, path]);
}

export default usePageMeta;

