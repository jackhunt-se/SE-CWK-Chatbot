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