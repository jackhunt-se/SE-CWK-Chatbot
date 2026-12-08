import { readFileSync } from "node:fs";

import {
  normaliseInput,
  resolveIntent,
} from "./intentMatcher.js";

import { applyConsequences } from "./gameState.js";

/**
 * Loads structured story data from the project directory.
 *
 * @param {string} relativePath - Path relative to this module.
 * @returns {object} Parsed JSON data.
 */
function loadJSON(relativePath) {
  return JSON.parse(
    readFileSync(
      new URL(relativePath, import.meta.url),
      "utf8"
    )
  );
}

const dialogue = loadJSON("../data/dialogue.json");
const encounters = loadJSON("../data/encounter.json");
const rules = loadJSON("../data/gameRules.json");

/**
 * Checks whether the player meets an action's requirements.
 *
 * @param {object} state - Current game state.
 * @param {object} requirements - Minimum gameplay values.
 * @returns {boolean} Whether the action is available.
 */
function meetsRequirements(state, requirements = {}) {
  return (
    state.trust >= (requirements.minimumTrust ?? 0) &&
    state.intelligence.length >=
      (requirements.minimumIntelligence ?? 0)
  );
}

/**
 * Ends the mission when suspicion reaches the configured threshold.
 *
 * @param {{ message: string, state: object }} result - Current turn.
 * @returns {{ message: string, state: object }} Finalised turn.
 */
function applyCaptureRule(result) {
  if (
    result.state.suspicion <
    rules.capture.suspicionThreshold
  ) {
    return result;
  }

  return {
    message: rules.capture.response,
    state: {
      ...result.state,
      ending: rules.capture.ending,
    },
  };
}

/**
 * Handles mission actions available throughout the conversation.
 *
 * @param {string} input - Normalised player message.
 * @param {object} state - Current game state.
 * @returns {object|null} Result for a recognised mission action.
 */
function processMissionAction(input, state) {
  const resolution = resolveIntent(
    input,
    rules.missionActions
  );

  if (resolution.status !== "matched") {
    return null;
  }

  const action = resolution.entry;

  // Only allow an ending when its required progress has been reached.
  if (!meetsRequirements(state, action.requirements)) {
    return {
      message: action.blockedResponse,
      state,
    };
  }

  return {
    message: action.successResponse,
    state: {
      ...state,
      ending: action.ending,
    },
  };
}

/**
 * Processes the player's response to a scripted encounter.
 *
 * @param {string} input - Normalised player message.
 * @param {object} state - Current game state.
 * @returns {{ message: string, state: object }} Conversation result.
 */
function processEncounter(input, state) {
  const encounter = encounters[state.scene];

  if (!encounter) {
    throw new Error(
      `Unknown encounter scene: ${state.scene}`
    );
  }

  const resolution = resolveIntent(
    input,
    encounter.branches
  );

  // Keep the player in the current scene when the answer is unclear.
  if (resolution.status === "ambiguous") {
    return {
      message:
        `${encounter.prompt} ` +
        rules.messages.ambiguousEncounter,
      state,
    };
  }

  if (resolution.status === "unmatched") {
    return {
      message:
        rules.sceneFallbacks[state.scene] ??
        encounter.prompt,
      state,
    };
  }

  const branch = resolution.entry;

  // Apply the branch's consequences and advance to the next scene.
  const nextState = applyConsequences(state, branch);
  nextState.scene = branch.nextScene;

  return applyCaptureRule({
    message: branch.response,
    state: nextState,
  });
}

/**
 * Continues the most recently discussed historical topic.
 *
 * @param {string} input - Normalised player message.
 * @param {object} state - Current game state.
 * @returns {object|null} Follow-up response, if recognised.
 */
function processFollowUp(input, state) {
  const isFollowUp = rules.followUpPhrases.some(
    (phrase) => normaliseInput(phrase) === input
  );

  if (!isFollowUp) {
    return null;
  }

  const topic = dialogue.find(
    (entry) => entry.id === state.currentTopic
  );

  if (!topic) {
    return {
      message: rules.messages.noFollowUpTopic,
      state,
    };
  }

  // Each historical topic has one additional follow-up response.
  if (state.followedUpTopics.includes(topic.id)) {
    return {
      message: rules.messages.repeatedFollowUp,
      state,
    };
  }

  return {
    message: topic.followUp,
    state: {
      ...state,
      followedUpTopics: [
        ...state.followedUpTopics,
        topic.id,
      ],
    },
  };
}

/**
 * Processes historical questions after the opening encounter.
 *
 * @param {string} input - Normalised player message.
 * @param {object} state - Current game state.
 * @returns {{ message: string, state: object }} Conversation result.
 */
function processHistoricalDialogue(input, state) {
  const followUp = processFollowUp(input, state);

  if (followUp) {
    return followUp;
  }

  const resolution = resolveIntent(input, dialogue);

  if (resolution.status === "ambiguous") {
    return {
      message: rules.messages.ambiguousDialogue,
      state,
    };
  }

  if (resolution.status === "unmatched") {
    return {
      message: rules.messages.unmatchedDialogue,
      state,
    };
  }

  const entry = resolution.entry;

  const previousCount =
    state.discussedIntents[entry.id] ?? 0;

  // Repeated topics cannot award the same trust or intelligence again.
  const nextState = applyConsequences(
    state,
    entry,
    previousCount === 0
  );

  nextState.currentTopic = entry.id;

  nextState.discussedIntents = {
    ...state.discussedIntents,
    [entry.id]: previousCount + 1,
  };

  // Select dialogue according to the number of previous visits.
  const response =
    previousCount < entry.responses.length
      ? entry.responses[previousCount]
      : entry.repeatResponse;

  const warning =
    nextState.suspicion ===
    rules.capture.suspicionThreshold - 1
      ? rules.messages.highSuspicionWarning
      : "";

  return applyCaptureRule({
    message: response + warning,
    state: nextState,
  });
}

/**
 * Selects the next story response for a player message.
 *
 * @param {string} message - Player's submitted message.
 * @param {object} state - Current game state.
 * @returns {{ message: string, state: object }} Conversation result.
 */
export function processStoryTurn(message, state) {
  // Finished missions cannot process additional gameplay actions.
  if (state.ending) {
    return {
      message: rules.messages.missionEnded,
      state,
    };
  }

  const input = normaliseInput(message);

  // Mission actions can be recognised at any conversation stage.
  const missionAction = processMissionAction(
    input,
    state
  );

  if (missionAction) {
    return missionAction;
  }

  // Scripted encounters take priority over general historical dialogue.
  if (state.scene !== "conversation") {
    return processEncounter(input, state);
  }

  return processHistoricalDialogue(input, state);
}