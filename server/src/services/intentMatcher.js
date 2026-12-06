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
    .replace(/\bya\b/g, "you")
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

/**
 * Checks whether a complete phrase appears in a normalised message.
 *
 * @param {string} input - Normalised message.
 * @param {string} phrase - Predefined matching phrase.
 * @returns {boolean} Whether the phrase is present.
 */
function containsPhrase(input, phrase) {
  const normalisedPhrase = normaliseInput(phrase);

  if (!normalisedPhrase) {
    return false;
  }

  // Surrounding spaces prevent partial matches within larger words.
  return ` ${input} `.includes(` ${normalisedPhrase} `);
}

/**
 * Checks whether an intent has been excluded by a matching rule.
 *
 * @param {string} input - Normalised message.
 * @param {object} entry - Intent definition.
 * @returns {boolean} Whether the intent is excluded.
 */
function isBlocked(input, entry) {
  if (!Array.isArray(entry.blockedBy)) {
    return false;
  }

  return entry.blockedBy.some(
    (phrase) =>
      typeof phrase === "string" &&
      containsPhrase(input, phrase)
  );
}

/**
 * Resolves the strongest recognised intent from a collection of rules.
 *
 * Matching is restricted to the supplied entries so that different
 * conversation scenes can recognise different player actions.
 *
 * @param {string} message - Player's message.
 * @param {object[]} entries - Available intent definitions.
 * @returns {object} Matched, ambiguous or unmatched result.
 */
export function resolveIntent(message, entries) {
  const input = normaliseInput(message);

  if (!input || !Array.isArray(entries)) {
    return { status: "unmatched" };
  }

  const matches = [];

  for (const entry of entries) {
    if (
      !entry ||
      !Array.isArray(entry.phrases) ||
      isBlocked(input, entry)
    ) {
      continue;
    }

    let strongestMatch = null;

    for (const phrase of entry.phrases) {
      if (
        typeof phrase !== "string" ||
        !containsPhrase(input, phrase)
      ) {
        continue;
      }

      const normalisedPhrase = normaliseInput(phrase);

      const candidate = {
        entry,
        phrase,
        wordCount: normalisedPhrase.split(" ").length,
        phraseLength: normalisedPhrase.length,
      };

      // Prefer more complete phrases within the same intent.
      if (
        !strongestMatch ||
        candidate.wordCount > strongestMatch.wordCount ||
        (
          candidate.wordCount === strongestMatch.wordCount &&
          candidate.phraseLength > strongestMatch.phraseLength
        )
      ) {
        strongestMatch = candidate;
      }
    }

    if (strongestMatch) {
      matches.push(strongestMatch);
    }
  }

  if (matches.length === 0) {
    return { status: "unmatched" };
  }

  // Rank exact phrase matches by specificity.
  matches.sort(
    (first, second) =>
      second.wordCount - first.wordCount ||
      second.phraseLength - first.phraseLength
  );

  const strongest = matches[0];

  const competingMatches = matches.filter(
    (candidate) =>
      candidate.wordCount === strongest.wordCount &&
      candidate.phraseLength === strongest.phraseLength
  );

  // Avoid choosing arbitrarily between equally strong intents.
  if (competingMatches.length > 1) {
    return {
      status: "ambiguous",
      candidates: competingMatches.map(
        (candidate) => candidate.entry.id
      ),
    };
  }

  return {
    status: "matched",
    entry: strongest.entry,
    phrase: strongest.phrase,
  };
}