import { readFileSync } from "node:fs";
import {
  normaliseInput,
  resolveIntent,
} from "./intentMatcher.js";

// Keep historical dialogue and encounter rules separate from the engine.
const dialogue = JSON.parse(
  readFileSync(
    new URL("../data/dialogue.json", import.meta.url),
    "utf8"
  )
);

const encounters = JSON.parse(
  readFileSync(
    new URL("../data/encounter.json", import.meta.url),
    "utf8"
  )
);

const FOLLOW_UP_PHRASES = new Set([
  "tell me more",
  "go on",
  "what do you mean",
  "can you explain",
  "why",
]);

/**
 * Creates a new game session with no conversation or mission progress.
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
 * Processes player input during the opening encounter.
 *
 * @param {string} input - Normalised player input.
 * @param {object} state - Current game state.
 * @returns {{ message: string, state: object }} Conversation result.
 */
function processEncounter(input, state) {
  const encounter = encounters[state.scene];

  const resolution = resolveIntent(
  input,
  encounter.branches
);

// Ambiguous or unsupported input leaves the current scene unchanged.
if (resolution.status === "ambiguous") {
  return {
    message:
      `${encounter.prompt} Please answer one point at a time.`,
    state,
  };
}

// Provide scene-specific guidance when an answer cannot be recognised.
if (resolution.status === "unmatched") {
  const hints = {
    arrival:
      "Are you offering to help, or have you come to learn about our cause?",
    reason_check:
      "Tell me what interests you. Is it poverty, inequality, or the history of the revolution?",
    cover_challenge:
      "Explain why you asked about our positions, or admit that your question was careless.",
  };

  return {
    message: hints[state.scene] ?? encounter.prompt,
    state,
  };
}

const branch = resolution.entry;

  // Apply the selected branch's gameplay consequences.
  state.suspicion += branch.suspicionChange;
  state.trust += branch.trustChange;
  state.scene = branch.nextScene;

  // End the mission when suspicion reaches the maximum value.
  if (state.suspicion >= 3) {
    state.ending = "captured";

    return {
      message:
        "Your cover has been exposed. The mission has failed.",
      state,
    };
  }

  return {
    message: branch.response,
    state,
  };
}

/**
 * Processes a player message and updates the conversation state.
 *
 * @param {string} message - Player's submitted message.
 * @param {object} previousState - Previous conversation state.
 * @returns {{ message: string, state: object }} Conversation result.
 */
export function processMessage(message, previousState) {
  const previous =
    previousState &&
    typeof previousState === "object" &&
    !Array.isArray(previousState)
      ? previousState
      : {};

  // Clone nested state to avoid modifying previous React state.
  const state = {
    ...getInitialState(),
    ...previous,

    intelligence: Array.isArray(previous.intelligence)
      ? [...previous.intelligence]
      : [],

    discussedIntents:
      previous.discussedIntents &&
      typeof previous.discussedIntents === "object" &&
      !Array.isArray(previous.discussedIntents)
        ? { ...previous.discussedIntents }
        : {},

    followedUpTopics: Array.isArray(previous.followedUpTopics)
      ? [...previous.followedUpTopics]
      : [],
  };

  // Prevent additional gameplay after an ending has been reached.
  if (state.ending) {
    return {
      message: "The mission has ended. Restart to play again.",
      state,
    };
  }

  const input = normaliseInput(message);

  // Allow the player to abandon the mission after meeting the conditions.
  if (
    input.includes("abandon the mission") ||
    input.includes("walk away from the mission")
  ) {
    if (
      state.trust >= 2 &&
      state.intelligence.length >= 1
    ) {
      state.ending = "change_of_heart";

      return {
        message:
          "You decide not to send your report. You leave with a " +
          "different understanding of the people you came to investigate.",
        state,
      };
    }

    return {
      message:
        "You need to learn more before you can make that decision.",
      state,
    };
  }

  // Allow mission completion once enough intelligence has been collected.
  if (
    input.includes("submit my report") ||
    input.includes("complete my mission")
  ) {
    if (state.intelligence.length >= 2) {
      state.ending = "success";

      return {
        message:
          "You submit your report. Your mission is complete in this " +
          "fictional version of history.",
        state,
      };
    }

    return {
      message:
        "You have not collected enough information to complete the mission.",
      state,
    };
  }

  // Resolve the opening encounter before general conversation begins.
  if (state.scene !== "conversation") {
    return processEncounter(input, state);
  }

  // Interpret short follow-up questions using the current topic.
  if (FOLLOW_UP_PHRASES.has(input)) {
    const topic = dialogue.find(
      (entry) => entry.id === state.currentTopic
    );

    if (!topic) {
      return {
        message:
          "What would you like me to explain: my past, my beliefs or the revolution?",
        state,
      };
    }

    // Provide one additional explanation per historical topic.
    if (!state.followedUpTopics.includes(topic.id)) {
      state.followedUpTopics.push(topic.id);

      return {
        message: topic.followUp,
        state,
      };
    }

    return {
      message:
        "We have already discussed that in more detail. What else interests you?",
      state,
    };
  }

  // Match general historical questions after the opening encounter.
  const resolution = resolveIntent(input, dialogue);

  if (resolution.status === "ambiguous") {
    return {
      message:
        "You have raised more than one subject. " +
        "Which would you like to discuss first?",
      state,
    };
  }

  if (resolution.status === "unmatched") {
    return {
      message:
        "Could you rephrase that? You can ask about my " +
        "past, beliefs or the revolution.",
      state,
    };
  }

  const match = resolution.entry;

  const previousCount =
    state.discussedIntents[match.id] ?? 0;

  // Record how often this topic has been discussed.
  state.discussedIntents[match.id] =
    previousCount + 1;

  state.currentTopic = match.id;

  // Award trust and intelligence once per topic.
  if (previousCount === 0) {
    state.trust += match.trustChange;

    if (
      match.clue &&
      !state.intelligence.includes(match.clue)
    ) {
      state.intelligence.push(match.clue);
    }
  }

  // Repeated military questions can continue increasing suspicion.
  state.suspicion += match.suspicionChange;

  if (state.suspicion >= 3) {
    state.ending = "captured";

    return {
      message:
        "Your cover has been exposed. The mission has failed.",
      state,
    };
  }

  // Use different dialogue depending on earlier conversations.
  const response =
    previousCount < match.responses.length
      ? match.responses[previousCount]
      : match.repeatResponse;

  // Add a warning when Che becomes increasingly suspicious.
  const warning =
    state.suspicion === 2
      ? "\n\nChe studies your expression before answering."
      : "";

  return {
    message: response + warning,
    state,
  };
}