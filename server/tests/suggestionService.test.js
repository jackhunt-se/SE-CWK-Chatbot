import test from "node:test";
import assert from "node:assert/strict";
import { loadScene } from "../src/services/sceneValidator.js";
import { createDialogueManager } from "../src/services/dialogueManager.js";
import { startStory, processStoryMessage } from "../src/services/storyCoordinator.js";
import { getSuggestedReplies, getSuggestionHint } from "../src/services/suggestionService.js";

function play(...messages) {
  let result = startStory();
  for (const message of messages) result = processStoryMessage(message, result.state);
  return result;
}

test("opening suggestions are playable without a fallback", () => {
  const story = startStory();
  const before = structuredClone(story.state);
  const options = getSuggestedReplies(story.state);
  assert.ok(options.length > 0);
  for (const reply of options) {
    const next = processStoryMessage(reply.message, story.state);
    assert.equal(next.state.fallbackCount, 0, reply.message);
  }
  assert.deepEqual(story.state, before);
});

test("historical suggestions expose the mission decision", () => {
  const current = play("skip introduction");
  const option = getSuggestedReplies(current.state).find(({ message }) => message === "move on");
  assert.ok(option);
  const next = processStoryMessage(option.message, current.state);
  assert.equal(next.state.sceneId, "mission_decision");
});

test("mission options do not bypass eligibility requirements", () => {
  const current = play("skip introduction", "move on");
  const options = getSuggestedReplies(current.state);
  assert.equal(options.length, 4);
  const blocked = processStoryMessage("submit my report", current.state);
  assert.equal(blocked.state.nodeId, "need_intelligence");
  assert.equal(getSuggestedReplies(blocked.state).length, 4);
});

test("progress hint only appears when an outcome can be reached", () => {
  assert.equal(getSuggestionHint(play("skip introduction").state), null);
  const ready = play("I wanna help", "people are suffering", "the revolution", "tell me more");
  assert.match(getSuggestionHint(ready.state), /consider your orders/i);
});

test("completed stories have no suggestions or hint", () => {
  const ended = play("i am a spy");
  assert.deepEqual(getSuggestedReplies(ended.state), []);
  assert.equal(getSuggestionHint(ended.state), null);
});

test("every suggested message triggers a valid node transition", () => {
  for (const filename of ["firstEncounter", "historicalConversation", "missionDecision"]) {
    const scene = loadScene(new URL(`../src/data/scenes/${filename}.json`, import.meta.url));
    const manager = createDialogueManager(scene);

    for (const node of scene.nodes) {
      const state = {
        ...manager.start().state,
        nodeId: node.id,
        pendingPromptId: node.prompt.id,
      };

      for (const suggestion of getSuggestedReplies(state)) {
        const result = manager.processTurn(suggestion.message, state);
        assert.equal(
          result.state.fallbackCount,
          0,
          `${scene.id}/${node.id}: ${suggestion.message}`
        );
      }
    }
  }
});
