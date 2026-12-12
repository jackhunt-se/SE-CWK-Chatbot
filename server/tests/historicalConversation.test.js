import test from "node:test";
import assert from "node:assert/strict";

import { loadScene } from "../src/services/sceneValidator.js";
import { createDialogueManager } from "../src/services/dialogueManager.js";

const scene = loadScene(
  new URL(
    "../src/data/scenes/historicalConversation.json",
    import.meta.url
  )
);

const manager = createDialogueManager(scene);

/**
 * Processes several messages within a fresh historical conversation.
 *
 * @param {...string} messages - Consecutive player messages.
 * @returns {object} Result from the final message.
 */
function play(...messages) {
  let result = manager.start();

  for (const message of messages) {
    result = manager.processTurn(message, result.state);
  }

  return result;
}

test("loads the complete historical conversation", () => {
  assert.equal(scene.id, "historical_conversation");
  assert.equal(scene.nodes.length, 11);
  assert.equal(scene.startNodeId, "topic_hub");
});

test("starts by offering historical discussion topics", () => {
  const result = manager.start();

  assert.equal(result.state.nodeId, "topic_hub");
  assert.match(result.message.text, /Batista/i);
});

test("recognises questions about Che's early life", () => {
  const result = play("Where were you born?");

  assert.equal(result.state.nodeId, "early_life_intro");
  assert.equal(result.state.currentTopic, "early_life");
  assert.equal(result.state.flags.discussed_early_life, true);

  assert.ok(result.message.sourceIds.length > 0);
});

test("follow-up questions reveal further historical information", () => {
  const result = play(
    "Where were you born?",
    "Tell me more"
  );

  assert.equal(result.state.nodeId, "early_life_detail");
  assert.ok(result.state.clues.includes("guatemala_1954"));
  assert.match(result.message.text, /Guatemala/i);
});

test("players can discuss the motives behind the revolution", () => {
  const result = play(
    "Why are you fighting?",
    "Tell me more"
  );

  assert.equal(result.state.nodeId, "revolution_detail");
  assert.ok(
    result.state.clues.includes("revolution_motives")
  );
});

test("players can explore Che's political beliefs", () => {
  const result = play(
    "your beliefs",
    "Tell me more"
  );

  assert.equal(result.state.nodeId, "ideology_detail");
  assert.ok(result.state.clues.includes("political_vision"));
});

test("discussing revolutionary methods records the moral question", () => {
  const result = play(
    "violence",
    "Tell me more"
  );

  assert.equal(result.state.nodeId, "methods_detail");
  assert.equal(
    result.state.flags.considered_cost_of_violence,
    true
  );
});

test("players can change topics without losing progress", () => {
  const result = play(
    "your travels",
    "Tell me more",
    "change topic",
    "your beliefs"
  );

  assert.equal(result.state.nodeId, "ideology_intro");
  assert.equal(result.state.currentTopic, "ideology");

  assert.equal(result.state.flags.discussed_early_life, true);
  assert.equal(result.state.flags.discussed_ideology, true);
  assert.ok(result.state.clues.includes("guatemala_1954"));
});

test("respectful disagreement does not increase suspicion", () => {
  const result = play(
    "the revolution",
    "I don't agree with you"
  );

  assert.equal(result.state.nodeId, "disagreement_response");
  assert.equal(result.state.flags.challenged_che, true);
  assert.equal(result.state.suspicion, 0);
});

test("repeated military probing can expose the player", () => {
  const result = play(
    "Where are your troops?",
    "Where are your troops?",
    "Where are your troops?"
  );

  assert.equal(result.exitId, "captured");
  assert.equal(result.state.suspicion, 3);
  assert.ok(result.message?.text);
});

test("apologising after a military question preserves suspicion", () => {
  const result = play(
    "Where are your troops?",
    "Sorry"
  );

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.suspicion, 1);
});

test("unrecognised messages do not change gameplay progress", () => {
  const result = play("banana");

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.fallbackCount, 1);
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.suspicion, 0);
  assert.deepEqual(result.state.clues, []);
});

test("negated interest does not select a historical topic", () => {
  const result = play(
    "I do not want to know about the revolution"
  );

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(
    result.state.flags.discussed_revolution,
    undefined
  );
});

test("revisiting a topic cannot award the same clue twice", () => {
  const result = play(
    "your travels",
    "tell me more",
    "change topic",
    "your travels",
    "tell me more"
  );

  assert.equal(
    result.state.clues.filter(
      (clue) => clue === "guatemala_1954"
    ).length,
    1
  );
});

test("players can finish the historical conversation", () => {
  const result = play(
    "the revolution",
    "tell me more",
    "move on"
  );

  assert.equal(result.exitId, "mission_decision");
  assert.equal(result.state.exitId, "mission_decision");
  assert.match(result.message.text, /decide/i);
});

test("yes continues the early-life answer", () => {
  const result = play("Where were you born?", "yes");

  assert.equal(result.state.nodeId, "early_life_detail");
  assert.ok(result.state.clues.includes("guatemala_1954"));
});

test("no declines the early-life answer without a reward", () => {
  const result = play("Where were you born?", "no thanks");

  assert.equal(result.state.nodeId, "topic_hub");
  assert.deepEqual(result.state.clues, []);
});

test("yes continues the revolution answer", () => {
  const result = play("Why are you fighting?", "yeah");

  assert.equal(result.state.nodeId, "revolution_detail");
  assert.ok(result.state.clues.includes("revolution_motives"));
});

test("no returns from the revolution answer", () => {
  const result = play("Why are you fighting?", "no");

  assert.equal(result.state.nodeId, "topic_hub");
  assert.deepEqual(result.state.clues, []);
});

test("yes at a non-yes-no prompt does not advance", () => {
  const result = play("yes");

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.fallbackCount, 1);
  assert.deepEqual(result.state.clues, []);
});

test("repeated yes cannot award the same clue twice", () => {
  const result = play(
    "Where were you born?",
    "yes",
    "change topic",
    "Where were you born?",
    "yes"
  );

  assert.equal(
    result.state.clues.filter(
      (clue) => clue === "guatemala_1954"
    ).length,
    1
  );
});

test("natural topic questions lead to the correct historical scenes", () => {
  const cases = [
    ["Why do you fight?", "revolution_intro"],
    ["What do you believe?", "ideology_intro"],
    ["the use of force", "methods_intro"],
  ];

  for (const [message, expectedNode] of cases) {
    const result = play(message);

    assert.equal(result.state.nodeId, expectedNode, message);
  }
});

test("declining a topic does not force the player into it", () => {
  const result = play(
    "I don't want to talk about the revolution"
  );

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(
    result.state.flags.discussed_revolution,
    undefined
  );
});