import test from "node:test";
import assert from "node:assert/strict";

import {
  createSession,
  getSession,
  saveSession,
} from "../src/services/sessionStore.js";

test("new sessions receive unique identifiers", () => {
  const first = createSession();
  const second = createSession();

  assert.notEqual(first.sessionId, second.sessionId);
  assert.equal(first.state.trust, 0);
  assert.equal(second.state.trust, 0);
});

test("game state can be saved and retrieved", () => {
  const session = createSession();

  const updatedState = {
    ...session.state,
    trust: 2,
    suspicion: 1,
  };

  const saved = saveSession(session.sessionId, updatedState);
  const storedState = getSession(session.sessionId);

  assert.equal(saved, true);
  assert.equal(storedState.trust, 2);
  assert.equal(storedState.suspicion, 1);
});

test("restarting creates a fresh session", () => {
  const original = createSession();

  saveSession(original.sessionId, {
    ...original.state,
    trust: 3,
  });

  const restarted = createSession(original.sessionId);

  assert.notEqual(original.sessionId, restarted.sessionId);
  assert.equal(getSession(original.sessionId), null);
  assert.equal(restarted.state.trust, 0);
});

test("unknown session identifiers are rejected", () => {
  assert.equal(getSession("unknown-session"), null);
  assert.equal(getSession(null), null);
  assert.equal(saveSession("unknown-session", {}), false);
});


test("FR-10.6: inactive sessions expire after one hour", (t) => {
  t.mock.method(Date, "now");

  const startTime = 1_000_000;
  Date.now.mock.mockImplementation(() => startTime);

  const session = createSession();

  // Simulate 61 minutes passing.
  Date.now.mock.mockImplementation(
    () => startTime + 61 * 60 * 1000
  );

  assert.equal(getSession(session.sessionId), null);
});

test("FR-10.7: active sessions are limited to 500", () => {
  // Create the first session.
  const oldestSession = createSession();

  // Create another 499 sessions to reach the limit.
  for (let i = 0; i < 499; i++) {
    createSession();
  }

  // The oldest session should still exist.
  assert.notEqual(
    getSession(oldestSession.sessionId),
    null
  );

  // Creating session 501 should evict the oldest.
  const newestSession = createSession();

  // The oldest session should now be unavailable.
  assert.equal(
    getSession(oldestSession.sessionId),
    null
  );

  // The newest session should be available.
  assert.notEqual(
    getSession(newestSession.sessionId),
    null
  );
});

test("NFR-08.3: invalid and expired sessions do not affect active sessions", (t) => {
  t.mock.method(Date, "now");

  const startTime = 1_000_000;
  Date.now.mock.mockImplementation(() => startTime);

  // Create Player A's session.
  const playerA = createSession();

  // Thirty minutes later, Player B starts.
  Date.now.mock.mockImplementation(
    () => startTime + 30 * 60 * 1000
  );

  const playerB = createSession();
  const originalStateB = structuredClone(
    getSession(playerB.sessionId)
  );

  // An unknown session must be rejected.
  assert.equal(getSession("invalid-session"), null);

  // Player B's state must remain unchanged.
  assert.deepEqual(
    getSession(playerB.sessionId),
    originalStateB
  );

  // Another 31 minutes pass.
  // A is expired (61 minutes); B is still active (31 minutes).
  Date.now.mock.mockImplementation(
    () => startTime + 61 * 60 * 1000
  );

  assert.equal(getSession(playerA.sessionId), null);

  // Player B must still have the same state.
  assert.deepEqual(
    getSession(playerB.sessionId),
    originalStateB
  );
});