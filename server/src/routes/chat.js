import { Router } from "express";

import { processMessage } from "../services/conversationEngine.js";

import {
  createSession,
  getSession,
  saveSession,
} from "../services/sessionStore.js";

const router = Router();

/**
 * Creates a new mission session.
 *
 * An existing session can be replaced when restarting a mission.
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

  return res.status(201).json(session);
});

/**
 * Processes a player message using the server's stored game state.
 */
router.post("/", (req, res) => {
  const { message, sessionId } = req.body ?? {};

  // Reject requests that do not identify an active session.
  if (
    typeof sessionId !== "string" ||
    sessionId.trim().length === 0
  ) {
    return res.status(400).json({
      error: "A valid session identifier is required.",
    });
  }

  // Validate user input before processing conversation rules.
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

  // The conversation engine only receives server-managed state.
  const result = processMessage(message, currentState);

  if (!saveSession(sessionId, result.state)) {
    return res.status(404).json({
      error: "Session expired during processing.",
    });
  }

  return res.json(result);
});

export default router;