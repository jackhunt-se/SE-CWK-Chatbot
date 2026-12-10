import test from "node:test";
import assert from "node:assert/strict";

import { loadScene } from "../src/services/sceneValidator.js";
import { createDialogueManager } from "../src/services/dialogueManager.js";

const scene = loadScene(
  new URL("../src/data/scenes/firstEncounter.json", import.meta.url)
);

const manager = createDialogueManager(scene);

/**
 * Plays a sequence of player messages through the first encounter.
 *
 * @param {...string} messages - Player messages in conversation order.
 * @returns {object} Final dialogue result.
 */
function play(...messages) {
  let result = manager.start();

  for (const message of messages) {
    result = manager.processTurn(message, result.state);
  }

  return result;
}

test("validates the complete seven-node encounter", () => {
  assert.equal(scene.nodes.length, 7);
  assert.equal(scene.startNodeId, "arrival");

  assert.deepEqual(
    scene.exits,
    ["historical_conversation", "captured"]
  );
});

test("begins with Che questioning the player", () => {
  const result = manager.start();

  assert.equal(result.state.nodeId, "arrival");
  assert.match(result.message.text, /what brings you/i);
});

test("offering help requires a believable explanation to gain trust", () => {
  const introduction = play("I wanna help");

  assert.equal(introduction.state.nodeId, "ask_help_motive");
  assert.equal(introduction.state.trust, 0);
  assert.equal(introduction.state.flags.offered_help, true);

  const explanation = manager.processTurn(
    "People are suffering",
    introduction.state
  );

  assert.equal(explanation.state.trust, 1);
  assert.equal(explanation.state.flags.expressed_concern, true);
  assert.equal(explanation.exitId, "historical_conversation");
});

test("refusing to help does not award trust", () => {
  const result = play("I don't wanna help");

  assert.equal(result.state.nodeId, "arrival");
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.fallbackCount, 1);
});

test("handles the natural language that previously caused repetition", () => {
  const first = play("idk the revolution i guess");

  assert.equal(first.state.nodeId, "ask_interest");

  const second = manager.processTurn(
    "the revolution",
    first.state
  );

  assert.equal(second.exitId, "historical_conversation");
  assert.equal(second.state.currentTopic, "revolution");
  assert.ok(second.message?.text);
});

test("recognises direct historical questions as topic changes", () => {
  const result = play("Where were you born?");

  assert.equal(result.exitId, "historical_conversation");
  assert.equal(result.state.currentTopic, "early_life");
  assert.match(result.message.text, /life before Cuba/i);
});

test("lets uncertain players select a topic", () => {
  const result = play("I have no idea", "your travels");

  assert.equal(result.exitId, "historical_conversation");
  assert.equal(result.state.currentTopic, "early_life");
});

test("allows disagreement without raising suspicion", () => {
  const first = play("I don't agree with you");

  assert.equal(first.state.nodeId, "ask_disagreement");

  const second = manager.processTurn("violence", first.state);

  assert.equal(second.exitId, "historical_conversation");
  assert.equal(second.state.currentTopic, "revolutionary_methods");
  assert.equal(second.state.suspicion, 0);
});

test("repeated sensitive questions expose the player's cover", () => {
  const result = play(
    "Where are your troops?",
    "Where are your troops?",
    "Where are your troops?"
  );

  assert.equal(result.exitId, "captured");
  assert.equal(result.state.suspicion, 3);
  assert.match(result.message.text, /cover has been exposed/i);
});

test("an apology resolves a challenge without removing suspicion", () => {
  const result = play(
    "Where are your troops?",
    "Sorry, I shouldn't have asked"
  );

  assert.equal(result.state.nodeId, "guarded_response");
  assert.equal(result.state.suspicion, 1);
  assert.equal(result.state.flags.apologised_for_probe, true);
});

test("players can withdraw a suspicious question", () => {
  const result = play(
    "Where are your troops?",
    "Forget I asked"
  );

  assert.equal(result.state.nodeId, "guarded_response");
  assert.equal(result.state.flags.withdrew_probe, true);
  assert.equal(result.state.suspicion, 1);
});

test("a sensitive request takes precedence over an offer of help", () => {
  const result = play(
    "I want to help, but where are your troops?"
  );

  assert.equal(result.state.nodeId, "cover_challenge");
  assert.equal(result.state.suspicion, 1);
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.flags.offered_help, undefined);
});

test("repeated unknown messages provide guidance without penalties", () => {
  const result = play("banana", "banana", "banana");

  assert.equal(result.state.fallbackCount, 3);
  assert.equal(result.state.suspicion, 0);
  assert.equal(result.state.trust, 0);
  assert.match(result.message.text, /skip introduction/i);
});

test("players can skip the encounter without gaining rewards", () => {
  const result = play("skip introduction");

  assert.equal(result.exitId, "historical_conversation");
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.clues.length, 0);
  assert.ok(result.message?.text);
});

test("admitting an undercover identity ends the encounter", () => {
  const result = play("I am a spy");

  assert.equal(result.exitId, "captured");
  assert.match(result.message.text, /conversation is over/i);
});