import { playClickSound } from "../utils/sound";
import { useEffect, useState, useCallback } from "react";
import Cards from "../components/Cards";
import { AlertTriangleIcon, RefreshIcon } from "../components/icons";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase.config";
import BlueprintSection from "../components/ui/BlueprintSection";
import SectionHeader from "../components/ui/SectionHeader";
import Footer from "../components/Footer";
import { cachedFetch, getCachedData, CACHE_TTL } from "../utils/cache";
import { calculateReadingTime, formatBlogDate, getBlogExcerpt } from "../utils/blog";
import { mergeBlogLists, LOCAL_BLOG_REGISTRY } from "../data/blogRegistry";
import { usePageMeta } from "../hooks/usePageMeta";

const BlogSkeleton = () => (
  <div className="flex flex-col bg-[var(--surface)] border border-[var(--line)] w-full animate-pulse h-full">
    <div className="w-full h-48 bg-black/[0.04] dark:bg-white/[0.03]"></div>
    <div className="flex flex-col p-5 gap-3 flex-grow">
      <div className="h-5 bg-black/[0.06] dark:bg-white/[0.05] w-3/4"></div>
      <div className="h-4 bg-black/[0.04] dark:bg-white/[0.03] w-full"></div>
      <div className="h-4 bg-black/[0.04] dark:bg-white/[0.03] w-2/3"></div>
      <div className="flex gap-2 mt-auto pt-2">
        <div className="h-5 w-16 bg-black/[0.05] dark:bg-white/[0.04]"></div>
      </div>
    </div>
  </div>
);

const Blogs = () => {
  usePageMeta({
    title: "Engineering Blog & Case Studies | Shaurya Upadhyay",
    description:
      "Technical articles, architecture breakdowns, and engineering case studies on React, Cloudflare Durable Objects, Java, and real-time systems by Shaurya Upadhyay.",
    path: "/blogs",
  });
  const [blogs, setBlogs] = useState(() => {
    const cached = getCachedData("firestore_blogs");
    return cached && cached.data ? mergeBlogLists(cached.data) : Object.values(LOCAL_BLOG_REGISTRY);
  });
  const [loading, setLoading] = useState(() => {
    const cached = getCachedData("firestore_blogs");
    if (Object.keys(LOCAL_BLOG_REGISTRY).length > 0) return false;
    return !cached || !cached.data || cached.data.length === 0;
  });
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);

  const fetchBlogs = useCallback(async () => {
    // If we don't already have cached blogs, show loading
    const cached = getCachedData("firestore_blogs");
    if (!cached || !cached.data || cached.data.length === 0) {
      setLoading(true);
    }
    setError(null);

    try {
      const blogsData = await cachedFetch(
        "firestore_blogs",
        async () => {
          const blogsRef = collection(db, "blogs");
          let querySnapshot;

          try {
            const q = query(blogsRef, orderBy("createdAt", "desc"));
            querySnapshot = await getDocs(q);
          } catch (orderErr) {
            console.warn("Ordered query failed, falling back to direct collection fetch:", orderErr);
            querySnapshot = await getDocs(blogsRef);
          }

          // If ordered query returned 0 documents, also try direct getDocs in case documents lack createdAt
          if (querySnapshot.empty) {
            querySnapshot = await getDocs(blogsRef);
          }

          const docs = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          // Sort client-side safely so that blogs with missing or varying date formats still sort properly
          docs.sort((a, b) => {
            const getTime = (val) => {
              if (!val) return 0;
              if (typeof val.toDate === "function") return val.toDate().getTime();
              if (val.seconds) return val.seconds * 1000;
              const d = new Date(val);
              return isNaN(d.getTime()) ? 0 : d.getTime();
            };
            const timeA = getTime(a.createdAt || a.updatedAt);
            const timeB = getTime(b.createdAt || b.updatedAt);
            return timeB - timeA;
          });

          return docs;
        },
        CACHE_TTL.FIRESTORE,
        retryCount > 0
      );

      setBlogs(mergeBlogLists(blogsData));
      setLoading(false);
    } catch (firebaseErr) {
      console.error("Firebase fetch failed: ", firebaseErr);
      if (blogs.length === 0) {
        const fallback = Object.values(LOCAL_BLOG_REGISTRY);
        setBlogs(fallback);
        if (fallback.length === 0) {
          setError("Unable to connect to Blog Database.");
        }
      }
      setLoading(false);
    }
  }, [retryCount, blogs.length]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs, retryCount]);

  useEffect(() => {
    let timeoutId;
    if (loading) {
      timeoutId = setTimeout(() => {
        setShowSkeleton(true);
      }, 200);
    } else {
      setShowSkeleton(false);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loading]);

  const handleRetry = () => {
    playClickSound();
    setRetryCount((prev) => prev + 1);
  };

  return (
    <div className="w-full flex flex-col">
      <BlueprintSection id="blogs" ariaLabel="Articles and Tutorials" noTopBorder={true}>
        <SectionHeader
          number="00"
          label="ARTICLES"
          title="All"
          accentWord="Articles"
          description="Tutorials, guides, and notes on software development"
        />

        <div className="p-6 sm:p-8 md:p-10 min-h-[60vh]">
          {/* Skeleton state */}
          {showSkeleton && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {[...Array(6)].map((_, i) => (
                <BlogSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-red-500/20 bg-red-500/[0.03] p-8 max-w-md mx-auto">
              <div className="p-3 bg-red-500/10 text-red-500 mb-3">
                <AlertTriangleIcon width={32} height={32} aria-hidden />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                Unable to Load Articles
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 font-tech">
                {error}
              </p>
              <button 
                onClick={handleRetry} 
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-950 dark:bg-white text-white dark:text-black font-tech text-xs tracking-wider uppercase"
              >
                <RefreshIcon width={16} height={16} aria-hidden />
                <span>Try Again</span>
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && blogs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-[var(--line)] bg-[var(--surface)] p-8 max-w-lg mx-auto">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
                No Articles Yet
              </h3>
              <p className="text-xs font-tech text-gray-500 dark:text-gray-400 max-w-md leading-relaxed">
                Articles are currently in draft. Check back soon for new guides on React, Java, and building web applications.
              </p>
            </div>
          )}

          {/* Success state */}
          {!loading && !error && blogs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {blogs.map((blog) => {
                const description = getBlogExcerpt(blog, 130);
                const contentForTime = (blog.content && blog.content.trim()) || blog.introduction || "";
                const readMins = calculateReadingTime(contentForTime);
                const pubDate = formatBlogDate(blog.createdAt);
                const metaLine = [pubDate, `${readMins} min read`].filter(Boolean).join(" · ");

                const tags = Array.isArray(blog.tags)
                  ? blog.tags.filter(Boolean).slice(0, 2)
                  : Array.isArray(blog.techStack)
                  ? blog.techStack.filter(Boolean).slice(0, 2)
                  : [];

                return (
                  <Cards
                    key={blog.id}
                    title={blog.title}
                    description={description}
                    categoryBadge={blog.category?.trim() || undefined}
                    metaLine={metaLine}
                    techStack={tags}
                    image={blog.thumbnailUrl || ""}
                    to={`/blogs/${blog.id}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </BlueprintSection>

      <Footer />
    </div>
  );
};

export default Blogs;
