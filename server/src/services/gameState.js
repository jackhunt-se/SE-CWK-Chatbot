/**
 * Creates the initial state for a new mission.
 *
 * @returns {object} Initial game state.
 */
export function getInitialState() {
  return {
    suspicion: 0,
    trust: 0,
    intelligence: [],
    ending: null,
    scene: "arrival",
    currentTopic: null,
    discussedIntents: {},
    followedUpTopics: [],
  };
}

/**
 * Copies the state before processing a turn, preserving the previous snapshot.
 *
 * @param {object} previousState - Previously stored game state.
 * @returns {object} Independent state for the next turn.
 */
export function copyGameState(previousState) {
  const previous =
    previousState !== null &&
    typeof previousState === "object" &&
    !Array.isArray(previousState)
      ? previousState
      : {};

  return {
    ...getInitialState(),
    ...previous,

    intelligence: Array.isArray(previous.intelligence)
      ? [...previous.intelligence]
      : [],

    discussedIntents:
      previous.discussedIntents !== null &&
      typeof previous.discussedIntents === "object" &&
      !Array.isArray(previous.discussedIntents)
        ? { ...previous.discussedIntents }
        : {},

    followedUpTopics: Array.isArray(previous.followedUpTopics)
      ? [...previous.followedUpTopics]
      : [],
  };
}

/**
 * Applies the consequences defined by a dialogue or encounter rule.
 *
 * Rewards may be limited to the first visit to a topic, while penalties
 * remain active for repeated suspicious questions.
 *
 * @param {object} state - Current game state.
 * @param {object} rule - Rule containing optional state changes.
 * @param {boolean} allowRewards - Whether trust and clues may be awarded.
 * @returns {object} Updated game state.
 */
export function applyConsequences(
  state,
  rule,
  allowRewards = true
) {
  const next = {
    ...state,
    intelligence: [...state.intelligence],
  };

  next.suspicion = Math.max(
    0,
    next.suspicion + (rule.suspicionChange ?? 0)
  );

  if (allowRewards) {
    next.trust = Math.max(
      0,
      next.trust + (rule.trustChange ?? 0)
    );

    if (
      typeof rule.clue === "string" &&
      !next.intelligence.includes(rule.clue)
    ) {
      next.intelligence.push(rule.clue);
    }
  }

  return next;
}