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
 * Creates a structured Che dialogue message.
 *
 * @param {string} text - Message content.
 * @returns {object} Structured fictional dialogue.
 */
function makeMessage(text) {
  return {
    speaker: "che",
    text,
    type: "fictional_reconstruction",
    sourceIds: [],
  };
}

/**
 * Adds a processing status and message collection to a dialogue result.
 *
 * The messages array supports transitions that produce both a closing
 * statement and the opening dialogue of the next scene.
 *
 * @param {object} result - Dialogue manager result.
 * @param {string} status - Current story processing status.
 * @returns {object} Standardised story result.
 */
function formatResult(result, status = "active") {
  return {
    ...result,
    status,
    messages: result.message ? [result.message] : [],
  };
}

/**
 * Returns a response without changing a completed story state.
 *
 * @param {object} state - Completed or awaiting story state.
 * @param {string} text - Response explaining the current status.
 * @param {string} status - Current processing status.
 * @returns {object} Unchanged story progress and response.
 */
function makeInactiveResult(state, text, status) {
  return formatResult(
    {
      message: makeMessage(text),
      state: structuredClone(state),
      events: [],
      exitId: state.exitId,
      transitionId: null,
      interpretation: null,
    },
    status
  );
}

/**
 * Marks the player's cover as exposed and ends gameplay.
 *
 * This also catches suspicion reaching the limit immediately after a
 * transition, including when suspicion was gained in an earlier scene.
 *
 * @param {object} result - Processed dialogue result.
 * @param {boolean} thresholdReached - Whether capture is enforced globally.
 * @returns {object} Completed game result.
 */
function finishCaptured(result, thresholdReached = false) {
  const message = thresholdReached
    ? makeMessage(
        "Your repeated questions have exposed your cover. The conversation is over."
      )
    : result.message ??
      makeMessage("Your cover has been exposed.");

  const events = thresholdReached
    ? [
        ...result.events.filter(
          (event) => event.type !== "node_entered"
        ),
        {
          type: "scene_exited",
          exitId: "captured",
        },
      ]
    : result.events;

  return formatResult(
    {
      ...result,
      message,
      events,
      exitId: "captured",
      state: {
        ...result.state,
        nodeId: null,
        pendingPromptId: null,
        exitId: "captured",
        ending: "captured",
      },
    },
    "ended"
  );
}

/**
 * Moves from the first encounter into historical conversation.
 *
 * If a historical topic was selected during the introduction, the next
 * scene opens directly on that subject instead of asking again.
 *
 * @param {object} encounterResult - First encounter exit result.
 * @returns {object} Historical conversation entry result.
 */
function enterHistoricalConversation(encounterResult) {
  const state = structuredClone(encounterResult.state);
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

    // Record a topic selected before the historical scene began.
    if (state.flags[entry.flag] !== true) {
      state.flags[entry.flag] = true;

      additionalEvents.push({
        type: "flag_changed",
        flag: entry.flag,
        value: true,
      });
    }
  }

  const nextResult = historicalConversation.startFrom(
    state,
    entry?.nodeId
  );

  const messages = [
    encounterResult.message,
    nextResult.message,
  ].filter(Boolean);

  return {
    ...nextResult,
    status: "active",
    messages,
    events: [
      ...encounterResult.events,
      ...additionalEvents,
      ...nextResult.events,
    ],
    transitionId: encounterResult.transitionId,
    interpretation: encounterResult.interpretation,
  };
}

/**
 * Starts a new V3 story from the opening encounter.
 *
 * @returns {object} Initial story dialogue and session state.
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
 * Processes one player message in the active V3 story scene.
 *
 * Scene managers process individual conversations. The coordinator
 * connects their exits and preserves the player's complete game state.
 *
 * @param {string} message - Player's submitted message.
 * @param {object} previousState - Active V3 session state.
 * @returns {object} Story response, events and updated state.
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

  if (previousState.ending === "captured") {
    return makeInactiveResult(
      previousState,
      "The mission has ended. Start a new mission to play again.",
      "ended"
    );
  }

  // The mission decision will become the next playable scene.
  if (previousState.exitId === "mission_decision") {
    return makeInactiveResult(
      previousState,
      "The mission decision scene has not been implemented yet.",
      "awaiting_mission_decision"
    );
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

    default:
      throw new Error(
        `Unknown active story scene: ${previousState.sceneId}`
      );
  }

  // Explicit capture transitions take precedence over scene handovers.
  if (result.exitId === "captured") {
    return finishCaptured(result);
  }

  if (result.state.suspicion >= SUSPICION_LIMIT) {
    return finishCaptured(result, true);
  }

  if (
    previousState.sceneId === "first_encounter" &&
    result.exitId === "historical_conversation"
  ) {
    return enterHistoricalConversation(result);
  }

  if (result.exitId === "mission_decision") {
    return formatResult(
      result,
      "awaiting_mission_decision"
    );
  }

  return formatResult(result);
}