import test from "node:test";
import assert from "node:assert/strict";

import {
  startStory,
  processStoryMessage,
} from "../src/services/storyCoordinator.js";

import { loadScene } from "../src/services/sceneValidator.js";
import { createDialogueManager } from "../src/services/dialogueManager.js";

/**
 * Plays player messages through the complete available V3 story.
 *
 * @param {...string} messages - Player messages in order.
 * @returns {object} Result of the final conversation turn.
 */
function play(...messages) {
  let result = startStory();

  for (const message of messages) {
    result = processStoryMessage(message, result.state);
  }

  return result;
}

test("starts the story in the first encounter", () => {
  const result = startStory();

  assert.equal(result.status, "active");
  assert.equal(result.state.sceneId, "first_encounter");
  assert.equal(result.state.nodeId, "arrival");
  assert.equal(result.state.ending, null);
  assert.equal(result.state.trust, 0);
});

test("preserves trust and flags when entering historical conversation", () => {
  const result = play(
    "I wanna help",
    "People are suffering"
  );

  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.trust, 1);
  assert.equal(result.state.flags.offered_help, true);
  assert.equal(result.state.flags.expressed_concern, true);
  assert.equal(result.state.exitId, null);

  // Both the previous scene's closing line and the new opening survive.
  assert.equal(result.messages.length, 2);
});

test("starts on the topic selected during the introduction", () => {
  const result = play(
    "idk the revolution i guess",
    "the revolution"
  );

  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );

  assert.equal(result.state.nodeId, "revolution_intro");
  assert.equal(result.state.currentTopic, "revolution");
  assert.equal(result.state.flags.discussed_revolution, true);
  assert.match(result.message.text, /Batista/i);
});

test("a historical question carries its topic into the next scene", () => {
  const result = play(
    "Where were you born?",
    "Tell me more"
  );

  assert.equal(result.state.nodeId, "early_life_detail");
  assert.equal(result.state.flags.discussed_early_life, true);
  assert.ok(result.state.clues.includes("guatemala_1954"));
});

test("Che can select a topic for an uncertain player", () => {
  const result = play(
    "I have no idea",
    "you choose"
  );

  assert.equal(result.state.nodeId, "revolution_intro");
  assert.equal(result.state.currentTopic, "revolution");
  assert.equal(
    result.state.flags.che_selected_revolution,
    true
  );
  assert.equal(result.state.flags.discussed_revolution, true);
});

test("skipping the introduction does not award gameplay progress", () => {
  const result = play("skip introduction");

  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );

  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.suspicion, 0);
  assert.deepEqual(result.state.clues, []);
});

test("suspicion is preserved when the player changes scenes", () => {
  const result = play(
    "Where are your troops?",
    "Sorry",
    "the revolution",
    "the revolution"
  );

  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );

  assert.equal(result.state.suspicion, 1);
  assert.equal(
    result.state.flags.apologised_for_probe,
    true
  );
});

test("suspicion from earlier scenes can expose the player's cover", () => {
  const result = play(
    "Where are your troops?",
    "Where are your troops?",
    "Sorry",
    "the revolution",
    "the revolution",
    "Where are your troops?"
  );

  assert.equal(result.status, "ended");
  assert.equal(result.state.suspicion, 3);
  assert.equal(result.state.ending, "captured");
  assert.equal(result.exitId, "captured");
});

test("admitting an undercover identity ends the complete story", () => {
  const result = play("I am a spy");

  assert.equal(result.status, "ended");
  assert.equal(result.state.ending, "captured");

  const furtherMessage = processStoryMessage(
    "I wanna help",
    result.state
  );

  assert.equal(furtherMessage.state.ending, "captured");
  assert.equal(furtherMessage.state.trust, 0);
});

test("historical discoveries survive into the mission decision", () => {
  const result = play(
    "I wanna help",
    "People are suffering",
    "the revolution",
    "Tell me more",
    "move on"
  );

  assert.equal(result.status, "active");
  assert.equal(result.state.sceneId, "mission_decision");
  assert.equal(result.state.nodeId, "decision");
  assert.equal(result.state.exitId, null);
  assert.equal(result.state.trust, 1);

  assert.ok(
    result.state.clues.includes("revolution_motives")
  );

  assert.equal(result.state.ending, null);
  assert.equal(result.message.speaker, "narrator");
  assert.equal(result.messages.length, 2);
});

test("returning to history preserves previously collected progress", () => {
  const decision = play(
    "Where were you born?",
    "Tell me more",
    "move on"
  );

  const result = processStoryMessage(
    "ask more questions",
    decision.state
  );

  assert.equal(result.status, "active");
  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );
  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.exitId, null);

  assert.deepEqual(
    result.state.clues,
    decision.state.clues
  );

  assert.deepEqual(
    result.state.flags,
    decision.state.flags
  );
});

test("processing a scene transition does not mutate the input state", () => {
  const manager = startStory();

  const first = processStoryMessage(
    "I wanna help",
    manager.state
  );

  const snapshot = structuredClone(first.state);

  processStoryMessage(
    "People are suffering",
    first.state
  );

  assert.deepEqual(first.state, snapshot);
});

test("a scene rejects an invalid handover", () => {
  const scene = loadScene(
    new URL(
      "../src/data/scenes/historicalConversation.json",
      import.meta.url
    )
  );

  const manager = createDialogueManager(scene);

  assert.throws(
    () => manager.startFrom(startStory().state),
    /Cannot enter historical_conversation/
  );
});