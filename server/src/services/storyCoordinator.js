
import { readFileSync } from "node:fs";

import { loadScene } from "./sceneValidator.js";
import { createDialogueManager } from "./dialogueManager.js";

const firstEncounter = createDialogueManager(
  loadScene(
    new URL("../data/scenes/firstEncounter.json", import.meta.url)
  )
);

const historicalConversation = createDialogueManager(
  loadScene(
    new URL(
      "../data/scenes/historicalConversation.json",
      import.meta.url
    )
  )
);

const missionDecision = createDialogueManager(
  loadScene(
    new URL("../data/scenes/missionDecision.json", import.meta.url)
  )
);

const endingData = JSON.parse(
  readFileSync(
    new URL("../data/endings.json", import.meta.url),
    "utf8"
  )
);

const SUSPICION_LIMIT = 3;

const TOPIC_ENTRIES = {
  early_life: {
    nodeId: "early_life_intro",
    flag: "discussed_early_life",
  },
  revolution: {
    nodeId: "revolution_intro",
    flag: "discussed_revolution",
  },
  ideology: {
    nodeId: "ideology_intro",
    flag: "discussed_ideology",
  },
  revolutionary_methods: {
    nodeId: "methods_intro",
    flag: "discussed_methods",
  },
};

/**
 * Creates a structured fictional message.
 *
 * @param {string} text - Message content.
 * @param {string} speaker - Che or the narrative voice.
 * @returns {object} Structured message.
 */
function makeMessage(text, speaker = "che") {
  return {
    speaker,
    text,
    type:
      speaker === "narrator"
        ? "fictional_narration"
        : "fictional_reconstruction",
    sourceIds: [],
  };
}

/**
 * Standardises results returned by individual scene managers.
 *
 * @param {object} result - Dialogue manager result.
 * @param {string} status - Story status.
 * @returns {object} Story result with a message collection.
 */
function formatResult(result, status = "active") {
  return {
    ...result,
    status,
    messages: result.message ? [result.message] : [],
  };
}

/**
 * Combines the end of one scene with the beginning of another.
 *
 * @param {object} previous - Completed scene result.
 * @param {object} next - New scene result.
 * @param {object[]} additionalEvents - Events generated during handover.
 * @returns {object} Continuous conversation result.
 */
function combineScenes(previous, next, additionalEvents = []) {
  return {
    ...next,
    status: "active",
    messages: [
      previous.message,
      next.message,
    ].filter(Boolean),
    events: [
      ...previous.events,
      ...additionalEvents,
      ...next.events,
    ],
    transitionId: previous.transitionId,
    interpretation: previous.interpretation,
  };
}

/**
 * Returns a message without changing completed gameplay state.
 *
 * @param {object} state - Completed game state.
 * @returns {object} Response with unchanged progress.
 */
function finishedStoryResponse(state) {
  return formatResult(
    {
      message: makeMessage(
        "This mission has ended. Start a new mission to play again.",
        "narrator"
      ),
      state: structuredClone(state),
      events: [],
      exitId: state.exitId,
      transitionId: null,
      interpretation: null,
    },
    "ended"
  );
}

/**
 * Finalises a story ending and attaches its historical debrief.
 *
 * Ending descriptions are loaded from data rather than embedded in the
 * coordinator. Every outcome preserves the player's final gameplay state.
 *
 * @param {object} result - Final scene transition.
 * @param {string} endingKey - Key from endings.json.
 * @param {object|null} overrideMessage - Optional capture explanation.
 * @returns {object} Completed story result.
 */
function finishEnding(result, endingKey, overrideMessage = null) {
  const outcome = endingData.outcomes[endingKey];

  if (!outcome) {
    throw new Error(`Unknown story ending: ${endingKey}`);
  }

  const state = structuredClone(result.state);

  state.ending = outcome.id;
  state.exitId = endingKey;
  state.nodeId = null;
  state.pendingPromptId = null;

  const message =
    overrideMessage ??
    result.message ??
    makeMessage(outcome.summary, "narrator");

  return {
    ...result,
    message,
    messages: [
      message,
      makeMessage(outcome.summary, "narrator"),
      makeMessage(
        endingData.historicalDebrief.text,
        "narrator"
      ),
    ],
    state,
    exitId: endingKey,
    status: "ended",
    endingInfo: {
      ...outcome,
      historicalDebrief: endingData.historicalDebrief,
    },
    events: [
      ...result.events.filter(
        (event) => event.type !== "node_entered"
      ),
      {
        type: "ending_reached",
        ending: outcome.id,
      },
    ],
  };
}

/**
 * Enters historical dialogue after completing the first encounter.
 *
 * A topic selected in the encounter becomes the opening historical
 * subject, rather than making the player select the same topic again.
 *
 * @param {object} result - First encounter completion result.
 * @returns {object} Historical scene entry.
 */
function enterHistoricalConversation(result) {
  const state = structuredClone(result.state);
  const additionalEvents = [];

  const selectedTopic =
    state.currentTopic ??
    (state.flags.che_selected_revolution
      ? "revolution"
      : null);

  const entry = selectedTopic
    ? TOPIC_ENTRIES[selectedTopic]
    : null;

  if (entry) {
    state.currentTopic = selectedTopic;

    if (state.flags[entry.flag] !== true) {
      state.flags[entry.flag] = true;

      additionalEvents.push({
        type: "flag_changed",
        flag: entry.flag,
        value: true,
      });
    }
  }

  const next = historicalConversation.startFrom(
    state,
    entry?.nodeId
  );

  return combineScenes(result, next, additionalEvents);
}

/**
 * Enters the private mission decision without resetting progress.
 *
 * @param {object} result - Historical scene completion result.
 * @returns {object} Mission decision entry.
 */
function enterMissionDecision(result) {
  const next = missionDecision.startFrom(result.state);

  return combineScenes(result, next);
}

/**
 * Returns from the mission decision to further historical discussion.
 *
 * The player's trust, suspicion, clues and story decisions are retained.
 *
 * @param {object} result - Mission decision completion result.
 * @returns {object} Historical conversation entry.
 */
function returnToHistoricalConversation(result) {
  const next = historicalConversation.startFrom(
    result.state,
    "topic_hub"
  );

  return combineScenes(result, next);
}

/**
 * Starts a fresh V3 game.
 *
 * @returns {object} Opening dialogue and initial gameplay state.
 */
export function startStory() {
  const result = firstEncounter.start();

  return formatResult({
    ...result,
    state: {
      ...result.state,
      ending: null,
    },
  });
}

/**
 * Processes a player message in the active story scene.
 *
 * Each dialogue manager handles its own nodes. The coordinator routes
 * scene exits, checks global capture and finalises story outcomes.
 *
 * @param {string} message - Submitted player message.
 * @param {object} previousState - Active server-managed story state.
 * @returns {object} Story result, messages and updated state.
 */
export function processStoryMessage(message, previousState) {
  if (typeof message !== "string") {
    throw new TypeError("Player message must be a string");
  }

  if (
    !previousState ||
    previousState.stateVersion !== 3
  ) {
    throw new Error("Invalid V3 story state");
  }

  if (previousState.ending) {
    return finishedStoryResponse(previousState);
  }

  let result;

  switch (previousState.sceneId) {
    case "first_encounter":
      result = firstEncounter.processTurn(
        message,
        previousState
      );
      break;

    case "historical_conversation":
      result = historicalConversation.processTurn(
        message,
        previousState
      );
      break;

    case "mission_decision":
      result = missionDecision.processTurn(
        message,
        previousState
      );
      break;

    default:
      throw new Error(
        `Unknown active story scene: ${previousState.sceneId}`
      );
  }

  // Capture overrides every other outcome when the cover is exposed.
  if (result.exitId === "captured") {
    return finishEnding(result, "captured");
  }

  if (result.state.suspicion >= SUSPICION_LIMIT) {
    return finishEnding(
      result,
      "captured",
      makeMessage(
        "Your repeated questions have exposed your cover. The mission has failed."
      )
    );
  }

  // Successful and conscience-driven mission endings.
  if (
    result.exitId === "mission_success" ||
    result.exitId === "change_of_heart"
  ) {
    return finishEnding(result, result.exitId);
  }

  // First encounter -> historical discussion.
  if (
    previousState.sceneId === "first_encounter" &&
    result.exitId === "historical_conversation"
  ) {
    return enterHistoricalConversation(result);
  }

  // Historical discussion -> mission decision.
  if (
    previousState.sceneId === "historical_conversation" &&
    result.exitId === "mission_decision"
  ) {
    return enterMissionDecision(result);
  }

  // Mission decision -> more historical discussion.
  if (
    previousState.sceneId === "mission_decision" &&
    result.exitId === "historical_conversation"
  ) {
    return returnToHistoricalConversation(result);
  }

  return formatResult(result);
}