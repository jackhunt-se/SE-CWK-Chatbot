import { randomUUID } from "node:crypto";
import { startStory } from "./storyCoordinator.js";

const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_SESSIONS = 500;

const sessions = new Map();

/**
 * Removes sessions that have exceeded their expiration time.
 * 
 * @param {number} now - Current timestamp in milliseconds.
 */
function removeExpiredSessions(now = Date.now()) {
    for (const [sessionId, session] of sessions) {
        if (session.expiresAt <= now) {
            sessions.delete(sessionId);
        }
    }
}

/**
 * Creates a new game session and optionally replaces an existing session.
 *
 * @param {string|null} previousSessionId - Session being restarted.
 * @returns {{ sessionId: string, state: object }} New session.
 */
export function createSession(previousSessionId = null) {
  removeExpiredSessions();

  // Remove the previous session when the player restarts.
  if (typeof previousSessionId === "string") {
    sessions.delete(previousSessionId);
  }

  // Limit the number of sessions held in server memory.
  if (sessions.size >= MAX_SESSIONS) {
    const oldestSessionId = sessions.keys().next().value;
    sessions.delete(oldestSessionId);
  }

  const sessionId = randomUUID();
  const story = startStory();
  const state = story.state;

  sessions.set(sessionId, {
    state,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  return {
    sessionId,
    state,
    messages: story.messages,
    status: story.status,
  };
}

/**
 * Retrieves the current state of an active game session.
 *
 * @param {string} sessionId - Unique session identifier.
 * @returns {object|null} Stored state or null if unavailable.
 */
export function getSession(sessionId) {
  if (typeof sessionId !== "string") {
    return null;
  }

  const session = sessions.get(sessionId);

  if (!session) {
    return null;
  }

  // Expired sessions cannot be used to continue a game.
  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }

  return session.state;
}

/**
 * Saves a new state for an existing game session.
 *
 * @param {string} sessionId - Unique session identifier.
 * @param {object} state - Updated game state.
 * @returns {boolean} Whether the session was updated.
 */
export function saveSession(sessionId, state) {
  if (getSession(sessionId) === null) {
    return false;
  }

  // Move updated sessions to the end of the collection.
  sessions.delete(sessionId);

  sessions.set(sessionId, {
    state,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  return true;
}