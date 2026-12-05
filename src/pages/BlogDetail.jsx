import PropTypes from "prop-types";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftIcon,
  TagIcon,
  GithubIcon,
  ExternalLinkSquareIcon,
  CopyIcon,
  CheckTickCircleIcon,
  LinkSlantIcon,
  LinkedinIcon,
  XComIcon,
} from "../components/icons";
import { doc, getDoc, collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase.config";
import BlueprintSection from "../components/ui/BlueprintSection";
import Footer from "../components/Footer";
import BlueprintParticles from "../components/ui/BlueprintParticles";
import { playCopySuccessChime, playClickSound } from "../utils/sound";
import { cachedFetch, getCachedData, CACHE_TTL } from "../utils/cache";
import {
  calculateReadingTime,
  countReadableWords,
  extractHeadings,
  formatBlogDate,
  getBlogExcerpt,
  slugifyHeading,
  toIsoDate,
} from "../utils/blog";
import { enrichBlogPost, LOCAL_BLOG_REGISTRY, mergeBlogLists } from "../data/blogRegistry";
import ReadingProgressBar from "../components/blog/ReadingProgressBar";
import TableOfContents from "../components/blog/TableOfContents";
import ArticleFigure from "../components/blog/ArticleFigure";
import ArticleShare from "../components/blog/ArticleShare";
import ProjectHighlights from "../components/blog/ProjectHighlights";
import ComparisonCard from "../components/blog/ComparisonCard";
import ArticleCallout from "../components/blog/ArticleCallout";
import {
  InfrastructureEvolutionDiagram,
  MultiplayerArchitectureDiagram,
} from "../components/blog/CrickAuctionDiagrams";

const SITE_URL = "https://www.ershaurya.dev";
const DEFAULT_TITLE = "Shaurya Upadhyay (ershaurya) | Software Engineer & Developer Portfolio";
const DEFAULT_DESCRIPTION =
  "Official portfolio of Shaurya Upadhyay (ershaurya), Software Engineer & Full Stack Developer building scalable systems with React.js & Java. Explore projects, code, and technical achievements at ershaurya.dev.";

function getNodeText(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join("");
  if (node && typeof node === "object" && node.props && node.props.children) {
    return getNodeText(node.props.children);
  }
  return "";
}

function setMetaTag(attrName, attrValue, content) {
  if (typeof document === "undefined" || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setBurstCount((c) => c + 1);
      playCopySuccessChime();
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="absolute top-3 right-3 p-1.5 rounded-none bg-[#161616]/90 hover:bg-[#202020] border border-gray-800 dark:border-white/10 text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 focus:opacity-100 z-10"
      title="Copy to clipboard"
      aria-label="Copy code to clipboard"
    >
      <BlueprintParticles trigger={burstCount} count={12} />
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.div
            key="copied"
            initial={{ scale: 0, rotate: -25, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 24,
              mass: 0.6,
            }}
            className="flex items-center gap-1 text-emerald-400 font-tech text-xs"
          >
            <CheckTickCircleIcon width={15} height={15} aria-hidden />
            <span className="text-[10px] font-semibold">COPIED</span>
          </motion.div>
        ) : (
          <motion.div
            key="copy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center"
          >
            <CopyIcon width={15} height={15} aria-hidden />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
};

CopyButton.propTypes = {
  text: PropTypes.string.isRequired,
};

const HeadingWithAnchor = ({ level, id, children }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAnchor = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      playCopySuccessChime();
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", `#${id}`);
      }
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error("Failed to copy section link:", err);
    }
  };

  const Tag = `h${level}`;
  const sizeStyles =
    level === 2
      ? "text-xl sm:text-2xl font-semibold tracking-tight text-gray-900 dark:text-[#F4F4F5] mt-12 mb-4 pb-2 border-b border-[var(--line)]"
      : level === 3
      ? "text-lg sm:text-xl font-semibold tracking-tight text-gray-900 dark:text-[#F4F4F5] mt-8 mb-3"
      : "text-base font-semibold text-gray-900 dark:text-[#F4F4F5] mt-6 mb-2";

  return (
    <Tag id={id} className={`group scroll-mt-24 flex items-baseline gap-2 ${sizeStyles}`}>
      <span>{children}</span>
      <button
        type="button"
        onClick={handleCopyAnchor}
        aria-label={`Copy direct link to section: ${getNodeText(children)}`}
        className="inline-flex items-center gap-1 shrink-0 p-1 text-gray-400 hover:text-black dark:hover:text-[#CDBDFF] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
      >
        {copied ? (
          <span className="inline-flex items-center gap-1 font-tech text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <CheckTickCircleIcon width={13} height={13} aria-hidden />
            <span>Copied</span>
          </span>
        ) : (
          <LinkSlantIcon width={14} height={14} aria-hidden />
        )}
      </button>
    </Tag>
  );
};

HeadingWithAnchor.propTypes = {
  level: PropTypes.oneOf([2, 3, 4]).isRequired,
  id: PropTypes.string.isRequired,
  children: PropTypes.node,
};

const BlogDetail = () => {
  const { id } = useParams();
  const articleRef = useRef(null);

  const [blog, setBlog] = useState(() => {
    const listCache = getCachedData("firestore_blogs");
    if (listCache && Array.isArray(listCache.data)) {
      const found = listCache.data.find((b) => b.id === id);
      if (found) return enrichBlogPost(found);
    }
    const singleCache = getCachedData(`firestore_blog_${id}`);
    if (singleCache && singleCache.data) return enrichBlogPost(singleCache.data);
    if (LOCAL_BLOG_REGISTRY[id]) return LOCAL_BLOG_REGISTRY[id];
    return null;
  });

  const [allBlogs, setAllBlogs] = useState(() => {
    const listCache = getCachedData("firestore_blogs");
    return listCache && Array.isArray(listCache.data) ? mergeBlogLists(listCache.data) : [];
  });

  const [loading, setLoading] = useState(() => {
    if (LOCAL_BLOG_REGISTRY[id]) return false;
    const listCache = getCachedData("firestore_blogs");
    if (listCache && Array.isArray(listCache.data) && listCache.data.some((b) => b.id === id)) {
      return false;
    }
    const singleCache = getCachedData(`firestore_blog_${id}`);
    return !singleCache || !singleCache.data;
  });

  const [error, setError] = useState(null);
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchBlogDetail = async () => {
      try {
        const blogData = await cachedFetch(
          `firestore_blog_${id}`,
          async () => {
            const blogRef = doc(db, "blogs", id);
            const blogSnap = await getDoc(blogRef);
            if (!blogSnap.exists()) {
              throw new Error("NOT_FOUND");
            }
            return { id: blogSnap.id, ...blogSnap.data() };
          },
          CACHE_TTL.FIRESTORE
        );

        if (active) {
          setBlog(enrichBlogPost(blogData));
          setLoading(false);
        }
      } catch (err) {
        if (!active) return;
        if (LOCAL_BLOG_REGISTRY[id]) {
          setBlog(LOCAL_BLOG_REGISTRY[id]);
          setLoading(false);
          return;
        }
        setError(err.message === "NOT_FOUND" ? "Blog not found" : "Unable to connect to Blog Database.");
        setLoading(false);
      }
    };

    const fetchAllForNav = async () => {
      try {
        const list = await cachedFetch(
          "firestore_blogs",
          async () => {
            const blogsRef = collection(db, "blogs");
            let snap;
            try {
              snap = await getDocs(query(blogsRef, orderBy("createdAt", "desc")));
            } catch {
              snap = await getDocs(blogsRef);
            }
            if (snap.empty) snap = await getDocs(blogsRef);
            return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          },
          CACHE_TTL.FIRESTORE
        );
        if (active) setAllBlogs(mergeBlogLists(list));
      } catch {
        // Non-fatal: prev/next nav simply won't render if list unavailable
      }
    };

    fetchBlogDetail();
    fetchAllForNav();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let timeoutId;
    if (loading) {
      timeoutId = setTimeout(() => setShowSkeleton(true), 200);
    } else {
      setShowSkeleton(false);
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loading]);

  const mainContent = useMemo(() => {
    if (!blog) return "";
    return (blog.content && blog.content.trim()) || (blog.introduction && blog.introduction.trim()) || "";
  }, [blog]);

  const readingTime = useMemo(() => calculateReadingTime(mainContent), [mainContent]);
  const wordCount = useMemo(() => countReadableWords(mainContent), [mainContent]);
  const headings = useMemo(() => extractHeadings(mainContent), [mainContent]);
  const showToc = headings.length >= 3 && wordCount >= 500;

  const publishedDate = useMemo(() => formatBlogDate(blog?.createdAt), [blog?.createdAt]);
  const updatedDate = useMemo(() => formatBlogDate(blog?.updatedAt), [blog?.updatedAt]);
  const showUpdated = Boolean(updatedDate && updatedDate !== publishedDate);

  const canonicalUrl = `${SITE_URL}/blogs/${id}`;

  // Dynamic SEO metadata & JSON-LD BlogPosting structured data
  useEffect(() => {
    if (!blog) return;

    const metaDescription = getBlogExcerpt(blog, 160);
    const pageTitle = `${blog.title} | Shaurya Upadhyay`;
    const ogImage = blog.thumbnailUrl || `${SITE_URL}/profile-portrait.webp`;

    document.title = pageTitle;
    setMetaTag("name", "description", metaDescription);
    setMetaTag("property", "og:type", "article");
    setMetaTag("property", "og:title", pageTitle);
    setMetaTag("property", "og:description", metaDescription);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:image", ogImage);
    setMetaTag("name", "twitter:title", pageTitle);
    setMetaTag("name", "twitter:description", metaDescription);
    setMetaTag("name", "twitter:url", canonicalUrl);
    setMetaTag("name", "twitter:image", ogImage);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    const previousCanonical = canonicalLink ? canonicalLink.getAttribute("href") : `${SITE_URL}/`;
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: metaDescription,
      image: ogImage,
      url: canonicalUrl,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
      author: {
        "@type": "Person",
        name: "Shaurya Upadhyay",
        url: SITE_URL,
      },
      publisher: {
        "@type": "Person",
        name: "Shaurya Upadhyay",
        url: SITE_URL,
      },
      datePublished: toIsoDate(blog.createdAt),
      dateModified: toIsoDate(blog.updatedAt || blog.createdAt),
      keywords: Array.isArray(blog.tags || blog.techStack)
        ? (blog.tags || blog.techStack).join(", ")
        : blog.category || undefined,
    };

    let scriptEl = document.getElementById("blog-jsonld");
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.id = "blog-jsonld";
      scriptEl.type = "application/ld+json";
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLd);

    return () => {
      document.title = DEFAULT_TITLE;
      setMetaTag("name", "description", DEFAULT_DESCRIPTION);
      setMetaTag("property", "og:type", "website");
      setMetaTag("property", "og:title", DEFAULT_TITLE);
      setMetaTag("property", "og:description", DEFAULT_DESCRIPTION);
      setMetaTag("property", "og:url", `${SITE_URL}/`);
      if (canonicalLink) {
        canonicalLink.setAttribute("href", previousCanonical || `${SITE_URL}/`);
      }
      const existingScript = document.getElementById("blog-jsonld");
      if (existingScript) existingScript.remove();
    };
  }, [blog, canonicalUrl]);

  // Previous / Next & Related articles
  const { prevPost, nextPost, relatedPosts } = useMemo(() => {
    if (!blog || allBlogs.length <= 1) {
      return { prevPost: null, nextPost: null, relatedPosts: [] };
    }
    const idx = allBlogs.findIndex((b) => b.id === blog.id);
    const prev = idx > 0 ? allBlogs[idx - 1] : null;
    const next = idx >= 0 && idx < allBlogs.length - 1 ? allBlogs[idx + 1] : null;
    const related = allBlogs
      .filter((b) => b.id !== blog.id && b.category && blog.category && b.category === blog.category)
      .slice(0, 2);
    return { prevPost: prev, nextPost: next, relatedPosts: related };
  }, [allBlogs, blog]);

  // Build Markdown component map with per-render deterministic heading IDs
  const slugCounter = new Map();
  const getNextHeadingId = (children) => {
    const base = slugifyHeading(getNodeText(children));
    const count = (slugCounter.get(base) || 0) + 1;
    slugCounter.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };

  const markdownComponents = {
    h2: ({ children }) => {
      const headingId = getNextHeadingId(children);
      return (
        <HeadingWithAnchor level={2} id={headingId}>
          {children}
        </HeadingWithAnchor>
      );
    },
    h3: ({ children }) => {
      const headingId = getNextHeadingId(children);
      return (
        <HeadingWithAnchor level={3} id={headingId}>
          {children}
        </HeadingWithAnchor>
      );
    },
    h4: ({ children }) => {
      const headingId = getNextHeadingId(children);
      return (
        <HeadingWithAnchor level={4} id={headingId}>
          {children}
        </HeadingWithAnchor>
      );
    },
    p: ({ node, children }) => {
      const hasBlockChild = node?.children?.some(
        (child) =>
          child.type === "element" &&
          ["img", "comparison", "diagram", "callout", "figure", "div", "section"].includes(
            child.tagName
          )
      );
      if (hasBlockChild) {
        return <>{children}</>;
      }
      return (
        <p className="my-5 text-[15.5px] sm:text-[16.5px] leading-[1.78] text-gray-700 dark:text-gray-300">
          {children}
        </p>
      );
    },
    ul: ({ children }) => (
      <ul className="my-5 pl-5 list-disc space-y-2 text-[15.5px] sm:text-[16px] leading-[1.75] text-gray-700 dark:text-gray-300 marker:text-gray-400 dark:marker:text-zinc-500">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-5 pl-5 list-decimal space-y-2 text-[15.5px] sm:text-[16px] leading-[1.75] text-gray-700 dark:text-gray-300 marker:font-tech marker:text-xs marker:text-gray-500">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-7 border-l-2 border-[#CDBDFF] pl-5 py-1 text-gray-800 dark:text-gray-200 italic [&>p]:my-2">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-10 border-[var(--line)]" />,
    a: ({ href, children, ...props }) => {
      const isExternal = href && /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-gray-950 dark:text-[#CDBDFF] underline decoration-black/30 dark:decoration-[#CDBDFF]/40 underline-offset-4 hover:decoration-black dark:hover:decoration-[#CDBDFF] transition-colors"
          {...props}
        >
          {children}
        </a>
      );
    },
    table: ({ children }) => (
      <div className="my-7 w-full overflow-x-auto border border-[var(--line)] custom-scrollbar">
        <table className="w-full text-left border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-black/[0.03] dark:bg-white/[0.03] border-b border-[var(--line)] font-tech text-[11px] uppercase tracking-wider text-gray-700 dark:text-gray-300">
        {children}
      </thead>
    ),
    th: ({ children }) => <th className="px-4 py-2.5 font-semibold">{children}</th>,
    td: ({ children }) => (
      <td className="px-4 py-2.5 border-t border-[var(--line)] text-gray-700 dark:text-gray-300">
        {children}
      </td>
    ),
    img: ({ src, alt, title }) => (
      <ArticleFigure src={src} alt={alt || ""} caption={title || ""} />
    ),
    code({ inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const codeString = String(children).replace(/\n$/, "");

      if (!inline && match) {
        return (
          <div className="relative group my-6 overflow-hidden border border-[var(--line)] bg-[#111116]">
            <CopyButton text={codeString} />
            <SyntaxHighlighter
              style={oneDark}
              language={match[1]}
              PreTag="div"
              customStyle={{
                margin: 0,
                padding: "1.25rem",
                fontSize: "0.85rem",
                background: "transparent",
              }}
              {...props}
            >
              {codeString}
            </SyntaxHighlighter>
          </div>
        );
      }

      return (
        <code
          className="font-tech bg-black/[0.04] dark:bg-white/[0.06] px-1.5 py-0.5 text-[0.85em] border border-[var(--line)] text-gray-900 dark:text-gray-200"
          {...props}
        >
          {children}
        </code>
      );
    },
    // Custom engineering blog shortcodes via rehypeRaw
    callout: ({ type, title, children }) => (
      <ArticleCallout type={type} title={title}>
        {children}
      </ArticleCallout>
    ),
    comparison: ({ id: compId }) => {
      const comp = blog?.comparisons?.[compId];
      return comp ? <ComparisonCard {...comp} /> : null;
    },
    diagram: ({ name }) => {
      if (name === "evolution") return <InfrastructureEvolutionDiagram />;
      if (name === "architecture") return <MultiplayerArchitectureDiagram />;
      return null;
    },
  };

  if (loading) {
    if (showSkeleton) {
      return (
        <div className="flex flex-col pt-8 pb-20 px-4 md:px-8 w-full max-w-5xl mx-auto gap-6 text-black dark:text-white">
          <div className="w-32 h-5 bg-black/[0.06] dark:bg-white/[0.06] animate-pulse" />
          <div className="w-full h-64 md:h-96 bg-black/[0.05] dark:bg-white/[0.04] border border-[var(--line)] animate-pulse" />
          <div className="flex flex-col gap-3 mt-2 max-w-[740px]">
            <div className="w-3/4 h-9 bg-black/[0.07] dark:bg-white/[0.06] animate-pulse" />
            <div className="w-1/2 h-4 bg-black/[0.05] dark:bg-white/[0.04] animate-pulse" />
          </div>
          <hr className="border-[var(--line)]" />
          <div className="flex flex-col gap-4 max-w-[740px]">
            <div className="w-full h-4 bg-black/[0.04] dark:bg-white/[0.04] animate-pulse" />
            <div className="w-11/12 h-4 bg-black/[0.04] dark:bg-white/[0.04] animate-pulse" />
            <div className="w-5/6 h-4 bg-black/[0.04] dark:bg-white/[0.04] animate-pulse" />
          </div>
        </div>
      );
    }
    return <div className="min-h-screen bg-[var(--bg-primary)]" />;
  }

  if (error && !blog) {
    return (
      <div className="w-full flex flex-col">
        <BlueprintSection id="blog-error" noTopBorder={true}>
          <div className="py-24 px-6 text-center max-w-lg mx-auto">
            <p className="font-tech text-xs uppercase tracking-widest text-red-500 mb-3">
              {error}
            </p>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-4 py-2 font-tech text-xs uppercase tracking-wider text-gray-800 dark:text-gray-200 hover:border-gray-400"
            >
              <ArrowLeftIcon width={14} height={14} aria-hidden />
              <span>Back to Blogs</span>
            </Link>
          </div>
        </BlueprintSection>
        <Footer />
      </div>
    );
  }

  if (!blog) return null;

  const tags = Array.isArray(blog.tags)
    ? blog.tags.filter(Boolean)
    : Array.isArray(blog.techStack)
    ? blog.techStack.filter(Boolean)
    : [];

  return (
    <div className="w-full flex flex-col">
      <ReadingProgressBar targetRef={articleRef} />

      <BlueprintSection id="blog-post" noTopBorder={true}>
        <article
          ref={articleRef}
          className="py-8 sm:py-10 px-5 sm:px-8 md:px-10 w-full text-black dark:text-white"
        >
          {/* Top Navigation */}
          <div className="mb-6">
            <Link
              to="/blogs"
              onClick={playClickSound}
              className="inline-flex items-center gap-2 font-tech text-xs uppercase tracking-wider text-gray-500 hover:text-black dark:hover:text-[#CDBDFF] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
            >
              <ArrowLeftIcon width={15} height={15} aria-hidden />
              <span>Back to Blogs</span>
            </Link>
          </div>

          {/* Article Header */}
          <header className="w-full flex flex-col gap-4">
            {/* Category + Tags */}
            {(blog.category?.trim() || tags.length > 0) && (
              <div className="flex flex-wrap items-center gap-2">
                {blog.category?.trim() && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[var(--line)] bg-[var(--surface)] font-tech text-[11px] uppercase tracking-wider text-gray-800 dark:text-gray-200">
                    <TagIcon width={12} height={12} aria-hidden />
                    {blog.category.trim()}
                  </span>
                )}
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 border border-[var(--line)] bg-black/[0.02] dark:bg-white/[0.02] font-tech text-[10px] uppercase tracking-wider text-gray-600 dark:text-[#71717A]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-gray-900 dark:text-[#F4F4F5] leading-[1.15]">
              {blog.title}
            </h1>

            {/* Subtitle / Short Description */}
            {blog.subtitle?.trim() && (
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed font-normal">
                {blog.subtitle.trim()}
              </p>
            )}

            {/* Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-tech text-xs text-gray-500 dark:text-[#71717A]">
              {publishedDate && <span>Published {publishedDate}</span>}
              {publishedDate && showUpdated && <span aria-hidden="true">·</span>}
              {showUpdated && <span>Updated {updatedDate}</span>}
              {(publishedDate || showUpdated) && <span aria-hidden="true">·</span>}
              <span>{readingTime} min read</span>
            </div>

            {/* Project Links & Share Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                {blog.githubUrl?.trim() && (
                  <a
                    href={blog.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClickSound}
                    className="inline-flex items-center gap-2 border border-[var(--line)] bg-[var(--surface)] hover:border-gray-400 dark:hover:border-white/30 px-3.5 py-1.5 font-tech text-xs tracking-wider uppercase text-gray-700 dark:text-gray-200 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
                  >
                    <GithubIcon width={14} height={14} aria-hidden />
                    <span>GitHub</span>
                  </a>
                )}
                {blog.liveDemoUrl?.trim() && (
                  <a
                    href={blog.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClickSound}
                    className="inline-flex items-center gap-2 bg-[#CDBDFF] hover:bg-[#b8a2ff] text-black px-3.5 py-1.5 font-tech text-xs font-semibold tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#CDBDFF]"
                  >
                    <ExternalLinkSquareIcon width={14} height={14} aria-hidden />
                    <span>Live Project</span>
                  </a>
                )}
              </div>

              <ArticleShare url={canonicalUrl} title={blog.title} compact />
            </div>
          </header>

          {/* Cover Image (eager-loaded for LCP, supports lightbox) */}
          {blog.thumbnailUrl?.trim() && (
            <div className="mt-7 w-full">
              <ArticleFigure
                src={blog.thumbnailUrl}
                alt={blog.title || "Article cover image"}
                priority={true}
                aspectRatio="16 / 9"
                className="!my-0"
              />
            </div>
          )}

          {/* Optional Project Highlights */}
          {Array.isArray(blog.projectHighlights) && blog.projectHighlights.length > 0 && (
            <div className="w-full">
              <ProjectHighlights items={blog.projectHighlights} />
            </div>
          )}

          <hr className="my-8 border-[var(--line)]" />

          {/* Mobile / Tablet Collapsible TOC */}
          {showToc && (
            <div className="mb-8 w-full lg:hidden">
              <TableOfContents headings={headings} variant="mobile" />
            </div>
          )}

          {/* Main Content (with floated desktop TOC at top-right so text uses full width after it) */}
          <div className="w-full flow-root">
            {showToc && <TableOfContents headings={headings} variant="desktop" />}

            {mainContent ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={markdownComponents}
              >
                {mainContent}
              </ReactMarkdown>
            ) : (
              <p className="font-tech text-xs text-gray-500 italic">
                No content available for this post.
              </p>
            )}
          </div>

          {/* Article Footer */}
          <footer className="mt-14 pt-8 border-t border-[var(--line)] w-full space-y-8">
            {/* Share & Project Links Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex flex-col gap-1">
                <span className="font-tech text-[10px] uppercase tracking-widest text-gray-500 dark:text-[#71717A]">
                  Share or explore
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {blog.liveDemoUrl?.trim() && (
                    <a
                      href={blog.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-tech text-xs text-gray-800 dark:text-[#CDBDFF] hover:underline"
                    >
                      <ExternalLinkSquareIcon width={13} height={13} aria-hidden />
                      <span>Live Project</span>
                    </a>
                  )}
                  {blog.githubUrl?.trim() && (
                    <a
                      href={blog.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-tech text-xs text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-[#CDBDFF]"
                    >
                      <GithubIcon width={13} height={13} aria-hidden />
                      <span>Source Code</span>
                    </a>
                  )}
                </div>
              </div>

              <ArticleShare url={canonicalUrl} title={blog.title} />
            </div>

            {/* Author Card */}
            <div className="border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src="/profile-portrait.webp"
                  alt="Shaurya Upadhyay"
                  width={48}
                  height={48}
                  loading="lazy"
                  className="w-12 h-12 object-cover border border-[var(--line)] shrink-0"
                />
                <div>
                  <div className="font-semibold text-sm text-gray-900 dark:text-[#F4F4F5]">
                    Shaurya Upadhyay
                  </div>
                  <div className="font-tech text-[11px] text-gray-500 dark:text-[#71717A]">
                    Software Engineer &amp; Full Stack Developer · Jaipur, India
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-gray-500 dark:text-[#71717A]">
                <a
                  href="https://github.com/Shaurya01836"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Shaurya Upadhyay on GitHub"
                  className="p-1.5 border border-[var(--line)] hover:text-black dark:hover:text-[#CDBDFF] transition-colors"
                >
                  <GithubIcon width={15} height={15} aria-hidden />
                </a>
                <a
                  href="https://www.linkedin.com/in/this-is-shaurya-upadhyay"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Shaurya Upadhyay on LinkedIn"
                  className="p-1.5 border border-[var(--line)] hover:text-black dark:hover:text-[#CDBDFF] transition-colors"
                >
                  <LinkedinIcon width={15} height={15} aria-hidden />
                </a>
                <a
                  href="https://x.com/shaurya01836"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Shaurya Upadhyay on X"
                  className="p-1.5 border border-[var(--line)] hover:text-black dark:hover:text-[#CDBDFF] transition-colors"
                >
                  <XComIcon width={15} height={15} aria-hidden />
                </a>
              </div>
            </div>

            {/* Previous / Next Navigation (only when available) */}
            {(prevPost || nextPost) && (
              <nav
                aria-label="Article navigation"
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prevPost ? (
                  <Link
                    to={`/blogs/${prevPost.id}`}
                    className="border border-[var(--line)] bg-[var(--surface)] p-4 hover:border-gray-400 dark:hover:border-white/30 transition-colors"
                  >
                    <span className="font-tech text-[10px] uppercase tracking-widest text-gray-500 dark:text-[#71717A]">
                      ← Previous Article
                    </span>
                    <div className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                      {prevPost.title}
                    </div>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost && (
                  <Link
                    to={`/blogs/${nextPost.id}`}
                    className="border border-[var(--line)] bg-[var(--surface)] p-4 hover:border-gray-400 dark:hover:border-white/30 transition-colors text-left sm:text-right"
                  >
                    <span className="font-tech text-[10px] uppercase tracking-widest text-gray-500 dark:text-[#71717A]">
                      Next Article →
                    </span>
                    <div className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                      {nextPost.title}
                    </div>
                  </Link>
                )}
              </nav>
            )}

            {/* Related Articles (only when available) */}
            {relatedPosts.length > 0 && (
              <section aria-label="Related articles" className="space-y-3">
                <h2 className="font-tech text-xs uppercase tracking-widest text-gray-500 dark:text-[#71717A]">
                  Related Articles
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedPosts.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/blogs/${rel.id}`}
                      className="border border-[var(--line)] bg-[var(--surface)] p-4 hover:border-gray-400 dark:hover:border-white/30 transition-colors"
                    >
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                        {rel.title}
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-[#71717A] line-clamp-2">
                        {getBlogExcerpt(rel, 100)}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <div>
              <Link
                to="/blogs"
                onClick={playClickSound}
                className="inline-flex items-center gap-2 font-tech text-xs uppercase tracking-wider text-gray-500 hover:text-black dark:hover:text-[#CDBDFF] transition-colors"
              >
                <ArrowLeftIcon width={14} height={14} aria-hidden />
                <span>Back to all articles</span>
              </Link>
            </div>
          </footer>
        </article>
      </BlueprintSection>
      <Footer />
    </div>
  );
};

export default BlogDetail;
