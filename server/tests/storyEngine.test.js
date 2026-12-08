import test from "node:test";
import assert from "node:assert/strict";

import {
  getInitialState,
  processMessage,
} from "../src/services/conversationEngine.js";

/**
 * Processes a sequence of messages using one continuous game state.
 *
 * @param {string[]} messages - Player messages in order.
 * @returns {object} Final game state.
 */
function playConversation(messages) {
  let state = getInitialState();

  for (const message of messages) {
    state = processMessage(message, state).state;
  }

  return state;
}

test("processing a turn does not modify the previous state", () => {
  const originalState = getInitialState();

  const result = processMessage(
    "I came to help",
    originalState
  );

  assert.deepEqual(
    originalState,
    getInitialState()
  );

  assert.equal(result.state.trust, 1);
  assert.equal(result.state.scene, "reason_check");
});

test("negative statements do not trigger mission abandonment", () => {
  const state = playConversation([
    "I came to help",
    "People are suffering",
    "Tell me about the revolution",
  ]);

  const result = processMessage(
    "I do not abandon the mission",
    state
  );

  assert.equal(result.state.ending, null);
});

test("completed missions cannot continue changing game state", () => {
  const state = playConversation([
    "I came to help",
    "People are suffering",
    "Tell me about the revolution",
    "Abandon the mission",
  ]);

  const result = processMessage(
    "Where are your troops stationed?",
    state
  );

  assert.equal(
    result.state.ending,
    "change_of_heart"
  );

  assert.equal(result.state.suspicion, 0);
});

test("follow-up questions do not award additional intelligence", () => {
  const state = playConversation([
    "I came to help",
    "People are suffering",
    "Where were you born?",
  ]);

  const result = processMessage(
    "Tell me more",
    state
  );

  assert.equal(result.state.intelligence.length, 1);
  assert.equal(result.state.currentTopic, "background");

  assert.ok(
    result.state.followedUpTopics.includes("background")
  );
});