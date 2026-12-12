import { Router } from "express";

import { processStoryMessage } from "../services/storyCoordinator.js";
import {
  createSession,
  getSession,
  saveSession,
} from "../services/sessionStore.js";

import {
  getSuggestedReplies,
  getSuggestionHint,
} from "../services/suggestionService.js";

const router = Router();

/**
 * Converts internal game state into the information React needs.
 * Story flags, transition identifiers and rules stay on the server.
 *
 * @param {object} state - Server-authoritative gameplay state.
 * @returns {object} Public gameplay summary.
 */
function publicState(state) {
  return {
    trust: state.trust,
    suspicion: state.suspicion,
    clueCount: state.clues.length,
    ending: state.ending,
    scene: state.sceneId,
  };
}

/**
 * Converts a V3 story message into the chat display format.
 *
 * @param {object} message - Structured story message.
 * @returns {object} Message for the frontend.
 */
function publicMessage(message) {
  return {
    sender: message.speaker,
    text: message.text,
    type: message.type,
    sourceIds: message.sourceIds,
  };
}

/**
 * Prepares the public API response.
 *
 * The original string message remains available for compatibility,
 * while messages contains every response from a story turn.
 *
 * @param {object} result - V3 story result.
 * @returns {object} API response payload.
 */
function publicResult(result) {
  const messages = result.messages.map(publicMessage);

  return {
    message: result.message?.text ?? "",
    messages,
    state: publicState(result.state),
    status: result.status,
    suggestedReplies: getSuggestedReplies(result.state),
    suggestionHint: getSuggestionHint(result.state),
    ...(result.endingInfo
      ? { endingInfo: result.endingInfo }
      : {}),
  };
}

/**
 * Starts a new mission, optionally replacing a previous session.
 */
router.post("/start", (req, res) => {
  const { previousSessionId = null } = req.body ?? {};

  if (
    previousSessionId !== null &&
    typeof previousSessionId !== "string"
  ) {
    return res.status(400).json({
      error: "Invalid previous session identifier.",
    });
  }

  const session = createSession(previousSessionId);

  return res.status(201).json({
    sessionId: session.sessionId,
    ...publicResult(session),
  });
});

/**
 * Processes one player message using server-stored V3 state.
 */
router.post("/", (req, res) => {
  const { message, sessionId } = req.body ?? {};

  if (
    typeof sessionId !== "string" ||
    sessionId.trim().length === 0
  ) {
    return res.status(400).json({
      error: "A valid session identifier is required.",
    });
  }

  if (
    typeof message !== "string" ||
    message.trim().length === 0 ||
    message.length > 500
  ) {
    return res.status(400).json({
      error: "Please enter a message of 1–500 characters.",
    });
  }

  const currentState = getSession(sessionId);

  if (currentState === null) {
    return res.status(404).json({
      error: "Session not found or expired.",
    });
  }

  const result = processStoryMessage(message, currentState);

  if (!saveSession(sessionId, result.state)) {
    return res.status(404).json({
      error: "Session expired during processing.",
    });
  }

  return res.json(publicResult(result));
});

export default router;