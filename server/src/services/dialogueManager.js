import { interpretMessage } from "./languageInterpreter.js";
import { validateScene } from "./sceneValidator.js";

/**
 * Returns a separate copy of an authored dialogue message.
 *
 * @param {object} message - Message from the scene definition.
 * @returns {object} Independent dialogue message.
 */
function copyMessage(message) {
  return {
    ...message,
    sourceIds: [...message.sourceIds],
  };
}

/**
 * Creates fallback dialogue using the current node's speaker.
 *
 * @param {string} text - Authored fallback response.
 * @param {string} speaker - Speaker associated with the active node.
 * @returns {object} Structured fallback message.
 */
function makeFallbackMessage(text, speaker = "che") {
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
 * Checks whether a dialogue transition's requirements are satisfied.
 *
 * Every declared condition must match before a transition is eligible.
 * Unrecognised or negated messages cannot activate positive actions.
 *
 * @param {object} when - Conditions defined by the story transition.
 * @param {object} interpretation - Interpreted player message.
 * @param {object} state - Current gameplay state.
 * @returns {boolean} Whether the transition can activate.
 */
function matchesConditions(when, interpretation, state) {
  if (interpretation.status !== "matched") {
    return false;
  }

  // Player-triggered transitions require an intent or topic.
  if (!when.intent && !when.topic) {
    return false;
  }

  if (
    when.intent &&
    interpretation.intent !== when.intent
  ) {
    return false;
  }

  if (
    when.topic &&
    interpretation.topic !== when.topic
  ) {
    return false;
  }

  if (
    when.tone &&
    interpretation.tone !== when.tone
  ) {
    return false;
  }

  if (
    typeof when.negated === "boolean" &&
    interpretation.negated !== when.negated
  ) {
    return false;
  }

  if (
    interpretation.negated &&
    when.negated !== true
  ) {
    return false;
  }

  const missingRequiredFlag = (when.flagsAll ?? []).some(
    (flag) => state.flags[flag] !== true
  );

  const hasExcludedFlag = (when.flagsNone ?? []).some(
    (flag) => state.flags[flag] === true
  );

  if (missingRequiredFlag || hasExcludedFlag) {
    return false;
  }

  // Prevent missions from ending before enough clues are collected.
  if (
    when.minimumClues !== undefined &&
    state.clues.length < when.minimumClues
  ) {
    return false;
  }

  return (when.statChecks ?? []).every((check) => {
    const value = state[check.key];

    switch (check.operator) {
      case "gte":
        return value >= check.value;

      case "lte":
        return value <= check.value;

      case "eq":
        return value === check.value;

      default:
        return false;
    }
  });
}

/**
 * Applies gameplay effects and records changes for other application layers.
 *
 * Effects are applied once per transition by default. Transitions marked
 * repeatableEffects may reapply numerical consequences on later turns.
 *
 * @param {object} state - Independent state for this turn.
 * @param {object} transition - Selected dialogue transition.
 * @param {string} transitionKey - Unique transition identifier.
 * @param {object[]} events - Events produced during the turn.
 */
function applyTransitionEffects(
  state,
  transition,
  transitionKey,
  events
) {
  const previouslyApplied =
    state.appliedTransitionIds.includes(transitionKey);

  if (!previouslyApplied) {
    state.appliedTransitionIds.push(transitionKey);
  }

  if (
    previouslyApplied &&
    transition.repeatableEffects !== true
  ) {
    return;
  }

  for (const effect of transition.effects) {
    switch (effect.type) {
      case "adjust_stat": {
        const previous = state[effect.key];

        const updated = Math.max(
          0,
          previous + effect.amount
        );

        state[effect.key] = updated;

        if (updated !== previous) {
          events.push({
            type: "stat_changed",
            stat: effect.key,
            delta: updated - previous,
          });
        }

        break;
      }

      case "set_flag": {
        if (state.flags[effect.key] !== effect.value) {
          state.flags[effect.key] = effect.value;

          events.push({
            type: "flag_changed",
            flag: effect.key,
            value: effect.value,
          });
        }

        break;
      }

      case "add_clue": {
        if (!state.clues.includes(effect.clueId)) {
          state.clues.push(effect.clueId);

          events.push({
            type: "clue_discovered",
            clueId: effect.clueId,
          });
        }

        break;
      }

      default:
        throw new Error(
          `Unsupported story effect: ${effect.type}`
        );
    }
  }
}

/**
 * Creates an independent dialogue manager for a validated story scene.
 *
 * Scene definitions are copied after validation so changes to the original
 * object cannot alter an active manager.
 *
 * @param {object} scene - Story scene definition.
 * @returns {object} Scene start and turn-processing functions.
 */
export function createDialogueManager(scene) {
  const definition = structuredClone(validateScene(scene));

  const nodes = new Map(
    definition.nodes.map((node) => [node.id, node])
  );

  // Sort transitions once instead of on every player message.
  const transitionsByNode = new Map(
    definition.nodes.map((node) => [
      node.id,
      [...node.transitions].sort(
        (left, right) =>
          right.priority - left.priority
      ),
    ])
  );

  /**
   * Starts a fresh conversation within this scene.
   *
   * @returns {object} Opening dialogue, initial state and events.
   */
  function start() {
    const node = nodes.get(definition.startNodeId);

    return {
      message: copyMessage(node.message),

      state: {
        stateVersion: 3,
        sceneId: definition.id,
        nodeId: node.id,
        pendingPromptId: node.prompt.id,
        currentTopic: null,
        trust: 0,
        suspicion: 0,
        clues: [],
        flags: {},
        visitedNodeIds: [node.id],
        appliedTransitionIds: [],
        fallbackCount: 0,
        exitId: null,
      },

      events: [
        {
          type: "node_entered",
          nodeId: node.id,
        },
      ],

      exitId: null,
      transitionId: null,
      interpretation: null,
    };
  }


/**
 * Enters a scene while preserving progress from the previous scene.
 *
 * Only scene-navigation fields are reset. Gameplay values, collected
 * clues, flags and previously applied effects remain unchanged.
 *
 * @param {object} previousState - Completed previous scene state.
 * @param {string} nodeId - Entry node for this scene.
 * @returns {object} Scene entry result with inherited state.
 */
function startFrom(
  previousState,
  nodeId = definition.startNodeId
) {
  if (
    !previousState ||
    previousState.stateVersion !== 3 ||
    previousState.exitId !== definition.id
  ) {
    throw new Error(
      `Cannot enter ${definition.id} from the supplied state`
    );
  }

  const node = nodes.get(nodeId);

  if (!node) {
    throw new Error(
      `Unknown entry node in ${definition.id}: ${nodeId}`
    );
  }

  const state = structuredClone(previousState);

  state.sceneId = definition.id;
  state.nodeId = node.id;
  state.pendingPromptId = node.prompt.id;
  state.fallbackCount = 0;
  state.exitId = null;

  if (!state.visitedNodeIds.includes(node.id)) {
    state.visitedNodeIds.push(node.id);
  }

  return {
    message: copyMessage(node.message),
    state,
    events: [
      {
        type: "node_entered",
        nodeId: node.id,
      },
    ],
    exitId: null,
    transitionId: null,
    interpretation: null,
  };
}

  /**
   * Processes one player message without modifying the previous state.
   *
   * @param {string} message - Player's submitted message.
   * @param {object} previousState - State from the active session.
   * @returns {object} Dialogue result, state and internal events.
   */
  function processTurn(message, previousState) {
    if (typeof message !== "string") {
      throw new TypeError(
        "Player message must be a string"
      );
    }

    if (
      !previousState ||
      previousState.stateVersion !== 3 ||
      previousState.sceneId !== definition.id
    ) {
      throw new Error(
        "Dialogue state does not belong to this scene"
      );
    }

    if (previousState.exitId !== null) {
      throw new Error(
        "This dialogue scene has already ended"
      );
    }

    const node = nodes.get(previousState.nodeId);

    if (!node) {
      throw new Error(
        `Unknown active dialogue node: ${previousState.nodeId}`
      );
    }

    // Interpret the message using the active node's conversation context.
    const interpretation = interpretMessage(message, {
      expectedIntents: node.prompt.expectedIntents,
      acceptedTopics: node.prompt.acceptedTopics,
      currentTopic: previousState.currentTopic,
    });

    // Priorities determine which eligible story transition wins.
    const transition = transitionsByNode
      .get(node.id)
      .find((candidate) =>
        matchesConditions(
          candidate.when,
          interpretation,
          previousState
        )
      );

    const nextState = structuredClone(previousState);

    if (!transition) {
      nextState.fallbackCount += 1;

      const fallbackKey =
        nextState.fallbackCount === 1
          ? "first"
          : nextState.fallbackCount === 2
            ? "repeated"
            : "escape";

      return {
        message: makeFallbackMessage(
          node.fallback[fallbackKey],
          node.message.speaker
        ),
        state: nextState,
        events: [],
        exitId: null,
        transitionId: null,
        interpretation,
      };
    }

    // A recognised transition resolves the current fallback sequence.
    nextState.fallbackCount = 0;

    if (interpretation.topic) {
      nextState.currentTopic = interpretation.topic;
    }

    const events = [];

    const transitionKey =
      `${definition.id}:${node.id}:${transition.id}`;

    applyTransitionEffects(
      nextState,
      transition,
      transitionKey,
      events
    );

    // Scene exits are resolved by the story coordinator, not this module.
    if (transition.next.type === "exit") {
      nextState.nodeId = null;
      nextState.pendingPromptId = null;
      nextState.exitId = transition.next.id;

      events.push({
        type: "scene_exited",
        exitId: transition.next.id,
      });

      return {
        message: transition.exitMessage
            ? copyMessage(transition.exitMessage)
            : null,
        state: nextState,
        events,
        exitId: transition.next.id,
        transitionId: transition.id,
        interpretation,
      };
    }

    const nextNode = nodes.get(transition.next.id);

    nextState.nodeId = nextNode.id;
    nextState.pendingPromptId = nextNode.prompt.id;

    if (!nextState.visitedNodeIds.includes(nextNode.id)) {
      nextState.visitedNodeIds.push(nextNode.id);
    }

    events.push({
      type: "node_entered",
      nodeId: nextNode.id,
    });

    return {
      message: copyMessage(nextNode.message),
      state: nextState,
      events,
      exitId: null,
      transitionId: transition.id,
      interpretation,
    };
  }

  return {
    start,
    startFrom,
    processTurn,
  };
}