/**
 * Utility to calculate estimated reading time for lesson and tutorial markdown content.
 */

export interface ReadingTimeResult {
  minutes: number;
  wordCount: number;
  label: string; // e.g., "3 min read"
  detailedLabel: string; // e.g., "3 min estimated reading time"
}

export function calculateReadingTime(
  content: string | undefined | null,
  wordsPerMinute: number = 180,
): ReadingTimeResult {
  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return {
      minutes: 1,
      wordCount: 0,
      label: "1 min read",
      detailedLabel: "1 min estimated reading time",
    };
  }

  // Strip code blocks and markdown formatting to count readable words
  const cleanText = content
    .replace(/```[\s\S]*?```/g, " ") // replace code blocks
    .replace(/`[^`]*`/g, " ") // replace inline code
    .replace(/#+\s/g, " ") // headers
    .replace(/!\[.*?\]\(.*?\)/g, " ") // images
    .replace(/\[.*?\]\(.*?\)/g, " ") // links
    .replace(/[^\w\s]/g, " ") // punctuation
    .trim();

  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Code snippets also require time to parse (~60-80 wpm equivalent)
  const codeMatches = content.match(/```[\s\S]*?```/g);
  const codeWords = codeMatches
    ? codeMatches.reduce((acc, code) => acc + code.split(/\s+/).length, 0)
    : 0;

  // Total reading time calculation (weighted for technical reading)
  const rawMinutes = wordCount / wordsPerMinute + (codeWords > 0 ? codeWords / 90 : 0);
  const minutes = Math.max(1, Math.round(rawMinutes));

  return {
    minutes,
    wordCount: wordCount + codeWords,
    label: `${minutes} min read`,
    detailedLabel: `${minutes} min estimated reading time`,
  };
}
