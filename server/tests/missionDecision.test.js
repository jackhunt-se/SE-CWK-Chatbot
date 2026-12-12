import test from "node:test";
import assert from "node:assert/strict";

import { loadScene } from "../src/services/sceneValidator.js";

import {
  startStory,
  processStoryMessage,
} from "../src/services/storyCoordinator.js";

/**
 * Plays consecutive messages through a fresh V3 game.
 *
 * @param {...string} messages - Player messages in order.
 * @returns {object} Final story result.
 */
function play(...messages) {
  let result = startStory();

  for (const message of messages) {
    result = processStoryMessage(message, result.state);
  }

  return result;
}

test("mission decision loads as a valid four-node scene", () => {
  const scene = loadScene(
    new URL(
      "../src/data/scenes/missionDecision.json",
      import.meta.url
    )
  );

  assert.equal(scene.id, "mission_decision");
  assert.equal(scene.nodes.length, 4);
  assert.equal(scene.startNodeId, "decision");
  assert.equal(scene.nodes[0].message.speaker, "narrator");
});

test("historical conversation enters the private mission decision", () => {
  const result = play(
    "skip introduction",
    "move on"
  );

  assert.equal(result.status, "active");
  assert.equal(result.state.sceneId, "mission_decision");
  assert.equal(result.state.nodeId, "decision");
  assert.equal(result.message.speaker, "narrator");
  assert.equal(result.state.ending, null);
});

test("submitting a report without enough clues is blocked", () => {
  const result = play(
    "skip introduction",
    "move on",
    "submit my report"
  );

  assert.equal(result.state.nodeId, "need_intelligence");
  assert.equal(result.state.ending, null);
  assert.deepEqual(result.state.clues, []);
  assert.equal(result.status, "active");
});

test("two different clues allow mission completion", () => {
  const result = play(
    "skip introduction",
    "your travels",
    "tell me more",
    "your beliefs",
    "tell me more",
    "move on",
    "submit my report"
  );

  assert.equal(result.status, "ended");
  assert.equal(result.state.ending, "success");
  assert.equal(result.exitId, "mission_success");
  assert.equal(result.state.flags.submitted_report, true);
  assert.equal(result.state.clues.length, 2);
  assert.equal(result.endingInfo.id, "success");
  assert.equal(result.messages.length, 3);
});

test("rejecting the mission without sufficient trust is blocked", () => {
  const result = play(
    "skip introduction",
    "the revolution",
    "tell me more",
    "move on",
    "refuse my orders"
  );

  assert.equal(result.state.nodeId, "need_reflection");
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.ending, null);
});

test("trust and historical discovery unlock change of heart", () => {
  const result = play(
    "I wanna help",
    "People are suffering",
    "the revolution",
    "tell me more",
    "move on",
    "refuse my orders"
  );

  assert.equal(result.status, "ended");
  assert.equal(result.state.ending, "change_of_heart");
  assert.equal(result.state.flags.rejected_orders, true);
  assert.equal(result.state.trust, 1);
  assert.equal(result.state.clues.length, 1);
});

test("returning to history preserves trust and clues", () => {
  const decision = play(
    "I wanna help",
    "People are suffering",
    "the revolution",
    "tell me more",
    "move on"
  );

  const result = processStoryMessage(
    "ask more questions",
    decision.state
  );

  assert.equal(
    result.state.sceneId,
    "historical_conversation"
  );
  assert.equal(result.state.nodeId, "topic_hub");
  assert.equal(result.state.trust, 1);
  assert.deepEqual(result.state.clues, decision.state.clues);
  assert.deepEqual(result.state.flags, decision.state.flags);
});

test("players can return for clues and complete a blocked mission", () => {
  const result = play(
    "skip introduction",
    "your travels",
    "tell me more",
    "move on",
    "submit my report",
    "ask more questions",
    "your beliefs",
    "tell me more",
    "move on",
    "submit my report"
  );

  assert.equal(result.status, "ended");
  assert.equal(result.state.ending, "success");
  assert.equal(result.state.clues.length, 2);
});

test("reviewing orders does not change gameplay progress", () => {
  const result = play(
    "skip introduction",
    "move on",
    "review my orders"
  );

  assert.equal(result.state.nodeId, "reflect_on_orders");
  assert.equal(result.state.trust, 0);
  assert.deepEqual(result.state.clues, []);
  assert.equal(result.message.speaker, "narrator");
});

test("unknown mission inputs use narration without penalties", () => {
  const result = play(
    "skip introduction",
    "move on",
    "banana"
  );

  assert.equal(result.state.nodeId, "decision");
  assert.equal(result.state.fallbackCount, 1);
  assert.equal(result.state.suspicion, 0);
  assert.equal(result.message.speaker, "narrator");
});

test("a negative statement cannot submit the report", () => {
  const result = play(
    "skip introduction",
    "move on",
    "I do not want to submit my report"
  );

  assert.equal(result.state.nodeId, "decision");
  assert.equal(result.state.ending, null);
  assert.equal(
    result.state.flags.submitted_report,
    undefined
  );
});

test("admitting an undercover identity still causes capture", () => {
  const result = play(
    "skip introduction",
    "move on",
    "I am a spy"
  );

  assert.equal(result.status, "ended");
  assert.equal(result.state.ending, "captured");
  assert.equal(result.exitId, "captured");
});

test("completed missions do not accept further gameplay changes", () => {
  const completed = play(
    "skip introduction",
    "your travels",
    "tell me more",
    "your beliefs",
    "tell me more",
    "move on",
    "submit my report"
  );

  const result = processStoryMessage(
    "I am a spy",
    completed.state
  );

  assert.equal(result.status, "ended");
  assert.deepEqual(result.state, completed.state);
});

test("every ending includes a historical debrief and sources", () => {
  const result = play("I am a spy");

  assert.match(
    result.endingInfo.historicalDebrief.text,
    /fictional/i
  );

  assert.ok(
    result.endingInfo.historicalDebrief.sources.length >= 2
  );

  assert.ok(
    result.messages.some(
      (message) => message.speaker === "narrator"
    )
  );
});

test("players can use the mission choices described by the narrator", () => {
  const submit = play(
    "skip introduction",
    "move on",
    "submit your report"
  );

  assert.equal(submit.state.nodeId, "need_intelligence");

  const refuse = play(
    "skip introduction",
    "move on",
    "refuse your orders"
  );

  assert.equal(refuse.state.nodeId, "need_reflection");

  const returnToHistory = play(
    "skip introduction",
    "move on",
    "return to the conversation"
  );

  assert.equal(
    returnToHistory.state.sceneId,
    "historical_conversation"
  );
});