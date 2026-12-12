import { readFileSync } from "node:fs";
import { normaliseInput } from "./textNormaliser.js";

const catalogue = JSON.parse(
  readFileSync(
    new URL("../data/languageCatalogue.json", import.meta.url),
    "utf8"
  )
);

/**
 * Checks whether a normalised input contains a complete phrase.
 *
 * @param {string} input - Normalised player input.
 * @param {string} phrase - Phrase from the language catalogue.
 * @returns {boolean} Whether the phrase is present.
 */
function containsPhrase(input, phrase) {
  const target = normaliseInput(phrase);

  return (
    target.length > 0 &&
    ` ${input} `.includes(` ${target} `)
  );
}

/**
 * Checks the phrase patterns belonging to a catalogue entry.
 *
 * @param {string} input - Normalised player input.
 * @param {object} entry - Intent or topic definition.
 * @returns {boolean} Whether an entry matches.
 */
function matchesEntry(input, entry) {
  return entry.phrases.some((phrase) => {
    const target = normaliseInput(phrase);

    return entry.exact
      ? input === target
      : containsPhrase(input, target);
  });
}

/**
 * Detects negation directed at a recognised conversational intention.
 *
 * @param {string} input - Normalised player input.
 * @param {string} intent - Recognised intention.
 * @returns {boolean} Whether that intention is negated.
 */
function isNegated(input, intent) {
  if (intent === "offer_help") {
    return (
      /\b(?:do not|will not|cannot|never) (?:want to |intend to |plan to )?help\b/.test(input) ||
      /\bnot (?:here|coming) to help\b/.test(input)
    );
  }
  
  if (intent === "express_interest") {
    return (
      /\b(?:not|never) interested\b/.test(input) ||
      /\bdo not want to (?:learn|understand|know|talk about|discuss|hear about)\b/.test(input) ||
      /\b(?:do not|never) care about\b/.test(input)
    );
  }

  return false;
}

/**
 * Distinguishes certain negative statements from requests for intelligence.
 *
 * @param {string} input - Normalised player input.
 * @returns {boolean} Whether the sensitive phrase is being denied.
 */
function isDeniedSensitiveRequest(input) {
  return (
    /\b(?:do not|never) (?:tell|show|reveal) me\b/.test(input) ||
    /\b(?:do not|never) want to know\b/.test(input) ||
    /\bdo not know where\b/.test(input) ||
    /\bnot asking\b/.test(input)
  );
}

/**
 * Identifies common question forms in normalised player input.
 *
 * @param {string} input - Normalised player input.
 * @returns {boolean} Whether the input appears to be a question.
 */
function isQuestion(input) {
  // Negative statements beginning with "do not" are not questions.
  if (
    /^(?:do not|will not|would not|cannot|can not|should not)\b/.test(input)
  ) {
    return false;
  }

  return (
    (
      input !== "why" &&
      /^(?:who|what|when|where|why|how|is|are|do|did|does|can|could|would|should)\b/.test(input)
    ) ||
    /^(?:tell me about|explain|describe)\b/.test(input)
  );
}

/**
 * Creates a consistent interpretation result for the dialogue manager.
 *
 * @param {string} status - matched, ambiguous or unmatched.
 * @param {string|null} intent - Primary conversational intention.
 * @param {string|null} topic - Recognised discussion topic.
 * @param {string} tone - Supported conversational tone.
 * @param {boolean} negated - Whether the intention is negated.
 * @param {object} candidates - Conflicting possible interpretations.
 * @returns {object} Structured interpretation.
 */
function makeResult(
  status,
  intent,
  topic,
  tone,
  negated = false,
  candidates = { intents: [], topics: [] }
) {
  return {
    status,
    intent,
    topic,
    tone,
    negated,
    candidates,
  };
}

/**
 * Interprets a player's message using the language catalogue and context.
 *
 * This function only identifies conversational meaning. It must not update
 * story state, apply gameplay effects or generate dialogue responses.
 *
 * @param {string} message - Raw player message.
 * @param {object} context - Expected intents and previous discussion topic.
 * @returns {object} Structured interpretation for the dialogue manager.
 */
export function interpretMessage(message, context = {}) {
  if (typeof message !== "string") {
    return makeResult("unmatched", null, null, "neutral");
  }

  const input = normaliseInput(message);

  const tone = catalogue.uncertaintyPhrases.some(
    (phrase) => containsPhrase(input, phrase)
  )
    ? "uncertain"
    : "neutral";

  if (!input) {
    return makeResult("unmatched", null, null, tone);
  }

  // Identify supported subjects independently from player intentions.
  const matchingTopics = catalogue.topics.filter(
    (entry) => matchesEntry(input, entry)
  );

  const topic =
    matchingTopics.length === 1
      ? matchingTopics[0].id
      : null;

  const expected = Array.isArray(context.expectedIntents)
    ? context.expectedIntents
    : [];

  // Score explicit intents, allowing the current prompt to influence ties.
  const matchingIntents = catalogue.intents
    .filter((entry) => matchesEntry(input, entry))
    .filter((entry) => {
      if (
        entry.id === "probe_sensitive" &&
        isDeniedSensitiveRequest(input)
      ) {
        return false;
      }

      if (
        entry.id === "admit_identity" &&
        /\bi am not (?:a |an )?(?:american )?(?:spy|agent)\b/.test(input)
      ) {
        return false;
      }

      return true;
    })
    .map((entry) => ({
      id: entry.id,
      score:
        entry.priority +
        (expected.includes(entry.id) ? 5 : 0),
    }))
    .sort((left, right) => right.score - left.score);

  let intent = matchingIntents[0]?.id ?? null;

  // Do not select arbitrarily between equally ranked intentions.
  if (
    matchingIntents.length > 1 &&
    matchingIntents[0].score === matchingIntents[1].score
  ) {
    const bestScore = matchingIntents[0].score;

    return makeResult(
      "ambiguous",
      null,
      topic,
      tone,
      false,
      {
        intents: matchingIntents
          .filter((entry) => entry.score === bestScore)
          .map((entry) => entry.id),
        topics: [],
      }
    );
  }

  // A short follow-up only makes sense when a previous topic exists.
  if (
    !intent &&
    input === "why" &&
    context.currentTopic
  ) {
    intent = "ask_followup";
  }

  if (!intent && isQuestion(input)) {
    intent = "ask_question";
  }

  // A named topic can be a valid short answer to Che's question.
  if (!intent && topic) {
    intent = "express_interest";
  }

  if (!intent && tone === "uncertain") {
    intent = "express_uncertainty";
  }

  // Ask for clarification if the message names conflicting topics.
  if (
    matchingTopics.length > 1 &&
    intent !== "admit_identity" &&
    intent !== "probe_sensitive"
  ) {
    return makeResult(
      "ambiguous",
      null,
      null,
      tone,
      false,
      {
        intents: [],
        topics: matchingTopics.map((entry) => entry.id),
      }
    );
  }

  if (!intent) {
    return makeResult("unmatched", null, topic, tone);
  }

  return makeResult(
    "matched",
    intent,
    topic,
    tone,
    isNegated(input, intent)
  );
}