/**
 * Normalises player messages and predefined phrases before matching.
 *
 * @param {string} text - Text to normalise.
 * @returns {string} Normalised text.
 */
export function normaliseInput(text) {
  if (typeof text !== "string") {
    return "";
  }

  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\b(don't|dont)\b/g, "do not")
    .replace(/\b(i'm|im)\b/g, "i am")
    .replace(/\b(i've|ive)\b/g, "i have")
    .replace(/\b(can't|cant)\b/g, "cannot")
    .replace(/\b(won't|wont)\b/g, "will not")
    .replace(/\b(shouldn't|shouldnt)\b/g, "should not")
    // Expand common informal expressions before matching.
    .replace(/\bwanna\b/g, "want to")
    .replace(/\bgonna\b/g, "going to")
    .replace(/\blemme\b/g, "let me")
    .replace(/\bgimme\b/g, "give me")
    .replace(/\bkinda\b/g, "kind of")
    .replace(/\bsorta\b/g, "sort of")
    .replace(/\boutta\b/g, "out of")
    .replace(/\bgotta\b/g, "got to")
    .replace(/\bwhatcha\b/g, "what are you")
    .replace(/\bhowdy\b/g, "hello")
    .replace(/\by'?all\b/g, "you all")
    .replace(/\bain't\b/g, "not")
    .replace(/\bu\b/g, "you")
    .replace(/\bya\b/g, "you")
    .replace(/\bur\b/g, "your")
    .replace(/\btho\b/g, "though")
    .replace(/\bthru\b/g, "through")
    .replace(/\bthx\b/g, "thanks")
    .replace(/\bty\b/g, "thank you")
    .replace(/\bnp\b/g, "no problem")
    .replace(/\btryna\b/g, "trying to")
    // Remove remaining punctuation and standardise whitespace.
    .replace(/'/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\byall\b/g, "you all")
    .replace(/\s+/g, " ")
    .trim();
}