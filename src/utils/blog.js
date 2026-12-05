/**
 * Reusable blog utilities: reading time, heading extraction, slugification,
 * date formatting, and snippet generation.
 */

const WORDS_PER_MINUTE = 220;

/**
 * Strip YAML frontmatter, HTML tags, code fences/formatting syntax, and markdown
 * punctuation to estimate readable word count accurately.
 */
export function countReadableWords(rawContent = "") {
  if (!rawContent || typeof rawContent !== "string") return 0;

  let text = rawContent;

  // Remove YAML frontmatter if present at start
  text = text.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, " ");

  // Remove fenced code block delimiters and language tags, but keep code tokens
  // weighted lightly (code lines take ~50% as long per token as prose, or strip symbols)
  text = text.replace(/```[\w-]*\r?\n([\s\S]*?)```/g, (_, code) => {
    const codeWords = code
      .replace(/[{}()[\];.,:=<>+\-*/!&|"'`\\]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    // Weight code tokens at 0.5x prose words so long snippets don't inflate reading time
    return " " + codeWords.slice(0, Math.ceil(codeWords.length * 0.5)).join(" ") + " ";
  });

  // Remove custom component tags like <callout ...> or <diagram ... />
  text = text.replace(/<[^>]+>/g, " ");

  // Remove markdown images ![alt](url) -> keep alt text only
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ");

  // Replace markdown links [label](url) -> keep label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ");

  // Remove markdown heading hashes, blockquote markers, list bullets, horizontal rules
  text = text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*_]{3,}\s*$/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "");

  // Remove inline code backticks, bold/italic/strikethrough markers
  text = text.replace(/[`*_~]/g, "");

  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

/**
 * Calculate reading time in minutes (minimum 1 min, rounded up, ~220 wpm).
 */
export function calculateReadingTime(rawContent = "") {
  const words = countReadableWords(rawContent);
  if (words === 0) return 1;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/**
 * Convert heading text into a clean URL-safe slug.
 */
export function slugifyHeading(text = "") {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

/**
 * Extract H2 and H3 headings from Markdown content with unique, stable IDs.
 * Ignores headings inside fenced code blocks.
 */
export function extractHeadings(markdown = "") {
  if (!markdown || typeof markdown !== "string") return [];

  const lines = markdown.split(/\r?\n/);
  const headings = [];
  const slugCounts = new Map();
  let inCodeBlock = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;

    const level = match[1].length; // 2 or 3
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();

    if (!rawText) continue;

    const baseSlug = slugifyHeading(rawText);
    const count = (slugCounts.get(baseSlug) || 0) + 1;
    slugCounts.set(baseSlug, count);
    const id = count === 1 ? baseSlug : `${baseSlug}-${count}`;

    headings.push({
      id,
      text: rawText,
      level,
    });
  }

  return headings;
}

/**
 * Parse Firestore Timestamp, ISO string, Date, or epoch into a Date instance.
 */
export function parseBlogDate(dateValue) {
  if (!dateValue) return null;
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? null : dateValue;
  }
  if (typeof dateValue.toDate === "function") {
    const d = dateValue.toDate();
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof dateValue.seconds === "number") {
    const d = new Date(dateValue.seconds * 1000);
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(dateValue);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Format a blog date cleanly, e.g. "Nov 11, 2026".
 */
export function formatBlogDate(dateValue) {
  const date = parseBlogDate(dateValue);
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format an ISO 8601 string for meta/JSON-LD tags.
 */
export function toIsoDate(dateValue) {
  const date = parseBlogDate(dateValue);
  return date ? date.toISOString() : undefined;
}

/**
 * Produce a clean plain-text excerpt for listing cards & meta descriptions.
 */
export function getBlogExcerpt(blog, maxLength = 140) {
  if (!blog) return "";
  const explicit = (blog.subtitle || blog.description || blog.introduction || "").trim();
  if (explicit) {
    return explicit.length > maxLength ? explicit.slice(0, maxLength - 3).trimEnd() + "..." : explicit;
  }
  const raw = (blog.content || "")
    .replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^[#\s*`_~>-]+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!raw) return "";
  return raw.length > maxLength ? raw.slice(0, maxLength - 3).trimEnd() + "..." : raw;
}

