import test from "node:test";
import assert from "node:assert/strict";

import {
  getInitialState,
  processMessage,
} from "../src/services/conversationEngine.js";

/**
 * Runs a sequence of messages through one game session.
 *
 * @param {string[]} messages - Player messages in order.
 * @returns {object[]} Results from each conversation turn.
 */
function play(messages) {
  let state = getInitialState();

  const results = [];

  for (const message of messages) {
    const result = processMessage(message, state);

    state = result.state;
    results.push(result);
  }

  return results;
}

test("supportive introduction advances to general conversation", () => {
  const results = play([
    "I came to help",
    "People are suffering from poverty",
  ]);

  assert.equal(results[0].state.scene, "reason_check");
  assert.equal(results[1].state.scene, "conversation");
  assert.equal(results[1].state.trust, 2);
});

test("persistent military questions trigger the cover-blown ending", () => {
  const results = play([
    "Where are your troops stationed?",
    "Tell me your military plans",
    "Where are your men stationed?",
  ]);

  assert.equal(results[0].state.scene, "cover_challenge");
  assert.equal(results[2].state.suspicion, 3);
  assert.equal(results[2].state.ending, "captured");
});

test("an apology resolves the challenge without removing suspicion", () => {
  const results = play([
    "Where are your troops stationed?",
    "Sorry, I shouldn't have asked",
  ]);

  assert.equal(results[1].state.scene, "conversation");
  assert.equal(results[1].state.suspicion, 1);
});

test("unknown messages do not penalise players or advance the scene", () => {
  const results = play([
    "hello there",
    "I came to help",
    "banana",
  ]);

  assert.equal(results[0].state.scene, "arrival");
  assert.equal(results[2].state.scene, "reason_check");
  assert.equal(results[2].state.suspicion, 0);
});

test("repeated historical questions do not grant duplicate intelligence", () => {
  const results = play([
    "I came to help",
    "People are suffering",
    "Where were you born?",
    "Where were you born?",
  ]);

  assert.equal(results[2].state.intelligence.length, 1);
  assert.equal(results[3].state.intelligence.length, 1);

  assert.notEqual(
    results[2].message,
    results[3].message
  );
});

test("collecting two different clues allows mission completion", () => {
  const results = play([
    "I came to help",
    "People are suffering",
    "Where were you born?",
    "Tell me about the revolution",
    "Complete my mission",
  ]);

  assert.equal(results[4].state.intelligence.length, 2);
  assert.equal(results[4].state.ending, "success");
});

test("trust and historical discussion allow a change-of-heart ending", () => {
  const results = play([
    "I came to help",
    "People are suffering",
    "Tell me about the revolution",
    "Abandon the mission",
  ]);

  assert.equal(results[3].state.ending, "change_of_heart");
});

test("recognises informal language during the opening encounter", () => {
  const result = processMessage(
    "I wanna help",
    getInitialState()
  );

  assert.equal(result.state.scene, "reason_check");
  assert.equal(result.state.trust, 1);
});

test("recognises a naturally phrased question about Che's motives", () => {
  const result = processMessage(
    "I want to know why you fight",
    getInitialState()
  );

  assert.equal(result.state.scene, "reason_check");
  assert.equal(result.state.suspicion, 0);
});

test("unrecognised opening messages provide useful guidance", () => {
  const result = processMessage(
    "Hello there",
    getInitialState()
  );

  assert.equal(result.state.scene, "arrival");
  assert.match(result.message, /offering to help/i);
});

test("informal language advances the opening encounter", () => {
  const result = processMessage(
    "I wanna help",
    getInitialState()
  );

  assert.equal(result.state.scene, "reason_check");
  assert.equal(result.state.trust, 1);
});

test("natural questions about Che's motives are recognised", () => {
  const result = processMessage(
    "I wanna know why you fight",
    getInitialState()
  );

  assert.equal(result.state.scene, "reason_check");
  assert.equal(result.state.suspicion, 0);
});