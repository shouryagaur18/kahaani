/**
 * Calculate estimated reading time in minutes based on average 200 words per minute
 */
function calculateReadingTime(text) {
  if (!text) return 1;
  // Strip HTML tags if any
  const cleanText = text.replace(/<[^>]*>?/gm, '');
  const wordCount = cleanText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(wordCount / 200);
  return Math.max(1, minutes);
}

module.exports = { calculateReadingTime };
