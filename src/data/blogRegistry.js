import { crickAuctionBlog } from "./blogs/crickAuction";

/**
 * Registry of local/version-controlled blog enhancements and standalone posts.
 * Any Firestore blog post works without an entry here; entries here enrich or
 * override specific slugs (e.g. rich engineering case studies) and act as an
 * offline/fallback source if Firestore is unavailable.
 */
export const LOCAL_BLOG_REGISTRY = {
  [crickAuctionBlog.id]: crickAuctionBlog,
};

/**
 * Merge a Firestore blog document with any matching local enhancement.
 */
export function enrichBlogPost(blog) {
  if (!blog) return null;
  const local = LOCAL_BLOG_REGISTRY[blog.id];
  if (!local) return blog;

  return {
    ...blog,
    ...local,
    // Preserve Firestore timestamps if present unless local specifies updatedAt
    createdAt: blog.createdAt || local.createdAt,
    updatedAt: local.updatedAt || blog.updatedAt,
    thumbnailUrl: local.thumbnailUrl || blog.thumbnailUrl,
    githubUrl: local.githubUrl || blog.githubUrl,
    liveDemoUrl: local.liveDemoUrl || blog.liveDemoUrl,
  };
}

/**
 * Merge a list of Firestore blogs with local registry entries (including any
 * local-only posts not yet present in Firestore).
 */
export function mergeBlogLists(firestoreBlogs = []) {
  const mergedMap = new Map();

  for (const blog of firestoreBlogs) {
    if (blog && blog.id) {
      mergedMap.set(blog.id, enrichBlogPost(blog));
    }
  }

  for (const [id, localBlog] of Object.entries(LOCAL_BLOG_REGISTRY)) {
    if (!mergedMap.has(id)) {
      mergedMap.set(id, localBlog);
    }
  }

  return Array.from(mergedMap.values());
}

