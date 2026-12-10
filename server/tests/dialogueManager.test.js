import test from "node:test";
import assert from "node:assert/strict";

import {
  createDialogueManager,
} from "../src/services/dialogueManager.js";

/**
 * Creates a valid scene for testing dialogue transitions and consequences.
 *
 * @returns {object} Independent test scene.
 */
function createTestScene() {
  const message = (text) => ({
    speaker: "che",
    text,
    type: "fictional_reconstruction",
    sourceIds: [],
  });

  const prompt = (id, expectedIntents, acceptedTopics = []) => ({
    id,
    expectedIntents,
    acceptedTopics,
  });

  const fallback = {
    first: "Please explain what brings you here.",
    repeated:
      "You can say you want to help or discuss the revolution.",
    escape: "You can skip the introduction.",
  };

  const nodeDestination = (id) => ({
    type: "node",
    id,
  });

  const exitDestination = (id) => ({
    type: "exit",
    id,
  });

  const transition = (
    id,
    priority,
    when,
    effects,
    next,
    repeatableEffects = false
  ) => ({
    id,
    priority,
    when,
    effects,
    next,
    repeatableEffects,
  });

  const node = (
    id,
    text,
    nodePrompt,
    transitions
  ) => ({
    id,
    message: message(text),
    prompt: nodePrompt,
    transitions,
    fallback,
  });

  return {
    schemaVersion: 1,
    id: "first_encounter",
    startNodeId: "arrival",
    exits: [
      "historical_conversation",
      "captured",
    ],
    nodes: [
      node(
        "arrival",
        "Why are you here?",
        prompt(
          "arrival_reason",
          [
            "offer_help",
            "probe_sensitive",
            "express_interest",
            "admit_identity",
            "skip_introduction",
          ],
          ["revolution"]
        ),
        [
          transition(
            "identity",
            100,
            { intent: "admit_identity" },
            [],
            exitDestination("captured")
          ),
          transition(
            "sensitive",
            90,
            { intent: "probe_sensitive" },
            [
              {
                type: "adjust_stat",
                key: "suspicion",
                amount: 1,
              },
            ],
            nodeDestination("cover_challenge"),
            true
          ),
          transition(
            "skip",
            80,
            { intent: "skip_introduction" },
            [],
            exitDestination("historical_conversation")
          ),
          transition(
            "help",
            50,
            {
              intent: "offer_help",
              negated: false,
            },
            [
              {
                type: "set_flag",
                key: "offered_help",
                value: true,
              },
              {
                type: "adjust_stat",
                key: "trust",
                amount: 1,
              },
            ],
            nodeDestination("ask_help_motive")
          ),
          transition(
            "interest",
            40,
            {
              intent: "express_interest",
              topic: "revolution",
            },
            [],
            exitDestination("historical_conversation")
          ),
          transition(
            "topic_clue",
            30,
            {
              intent: "ask_question",
              topic: "ideology",
            },
            [
              {
                type: "add_clue",
                clueId: "ideology_context",
              },
              {
                type: "adjust_stat",
                key: "trust",
                amount: 1,
              },
            ],
            nodeDestination("arrival")
          ),
        ]
      ),
      node(
        "ask_help_motive",
        "Why do you want to help?",
        prompt(
          "explain_motives",
          ["explain_motive"]
        ),
        [
          transition(
            "skip_motive",
            80,
            { intent: "skip_introduction" },
            [],
            exitDestination("historical_conversation")
          ),
          transition(
            "explain",
            40,
            {
              intent: "explain_motive",
              flagsAll: ["offered_help"],
            },
            [],
            exitDestination("historical_conversation")
          ),
        ]
      ),
      node(
        "cover_challenge",
        "Why do you ask about our positions?",
        prompt(
          "challenge",
          ["probe_sensitive"]
        ),
        [
          transition(
            "caught",
            100,
            {
              intent: "probe_sensitive",
              statChecks: [
                {
                  key: "suspicion",
                  operator: "gte",
                  value: 2,
                },
              ],
            },
            [
              {
                type: "adjust_stat",
                key: "suspicion",
                amount: 1,
              },
            ],
            exitDestination("captured"),
            true
          ),
          transition(
            "again",
            90,
            { intent: "probe_sensitive" },
            [
              {
                type: "adjust_stat",
                key: "suspicion",
                amount: 1,
              },
            ],
            nodeDestination("cover_challenge"),
            true
          ),
          transition(
            "skip_challenge",
            80,
            { intent: "skip_introduction" },
            [],
            exitDestination("historical_conversation")
          ),
        ]
      ),
    ],
  };
}

test("starts at the opening dialogue node", () => {
  const manager = createDialogueManager(createTestScene());
  const result = manager.start();

  assert.equal(result.state.stateVersion, 3);
  assert.equal(result.state.nodeId, "arrival");
  assert.equal(result.state.pendingPromptId, "arrival_reason");
  assert.equal(result.message.text, "Why are you here?");
});

test("offering help advances the dialogue and increases trust", () => {
  const manager = createDialogueManager(createTestScene());

  const result = manager.processTurn(
    "I wanna help",
    manager.start().state
  );

  assert.equal(result.state.nodeId, "ask_help_motive");
  assert.equal(result.state.trust, 1);
  assert.equal(result.state.flags.offered_help, true);
  assert.equal(result.state.pendingPromptId, "explain_motives");
});

test("negating an offer does not increase trust", () => {
  const manager = createDialogueManager(createTestScene());

  const result = manager.processTurn(
    "I don't wanna help",
    manager.start().state
  );

  assert.equal(result.state.trust, 0);
  assert.equal(result.state.nodeId, "arrival");
  assert.equal(result.state.fallbackCount, 1);
});

test("understands an uncertain answer about the revolution", () => {
  const manager = createDialogueManager(createTestScene());

  const result = manager.processTurn(
    "idk the revolution i guess",
    manager.start().state
  );

  assert.equal(result.exitId, "historical_conversation");
  assert.equal(result.state.currentTopic, "revolution");
  assert.equal(result.message, null);
});

test("unknown messages produce increasingly useful guidance", () => {
  const manager = createDialogueManager(createTestScene());

  let result = manager.processTurn(
    "banana",
    manager.start().state
  );

  assert.match(result.message.text, /Please explain/);

  result = manager.processTurn("banana", result.state);

  assert.match(result.message.text, /You can say/);

  result = manager.processTurn("banana", result.state);

  assert.match(result.message.text, /skip the introduction/i);
  assert.equal(result.state.fallbackCount, 3);
  assert.equal(result.state.trust, 0);
  assert.equal(result.state.suspicion, 0);
});

test("processing a turn preserves the previous state", () => {
  const manager = createDialogueManager(createTestScene());

  const original = manager.start().state;
  const snapshot = structuredClone(original);

  manager.processTurn("I wanna help", original);

  assert.deepEqual(original, snapshot);
});

test("repeated dialogue cannot award duplicate trust or clues", () => {
  const manager = createDialogueManager(createTestScene());

  let state = manager.start().state;

  state = manager.processTurn(
    "Tell me about your beliefs",
    state
  ).state;

  state = manager.processTurn(
    "Tell me about your beliefs",
    state
  ).state;

  assert.equal(state.trust, 1);
  assert.deepEqual(state.clues, ["ideology_context"]);
});

test("repeated confidential questions increase suspicion", () => {
  const manager = createDialogueManager(createTestScene());

  let state = manager.start().state;

  state = manager.processTurn(
    "Where are your troops?",
    state
  ).state;

  assert.equal(state.suspicion, 1);

  state = manager.processTurn(
    "Where are your troops?",
    state
  ).state;

  assert.equal(state.suspicion, 2);

  const result = manager.processTurn(
    "Where are your troops?",
    state
  );

  assert.equal(result.state.suspicion, 3);
  assert.equal(result.exitId, "captured");
});

test("story flags can restrict available transitions", () => {
  const manager = createDialogueManager(createTestScene());

  const state = manager.processTurn(
    "I wanna help",
    manager.start().state
  ).state;

  const result = manager.processTurn(
    "People are suffering",
    state
  );

  assert.equal(result.exitId, "historical_conversation");
});

test("a completed scene cannot continue processing messages", () => {
  const manager = createDialogueManager(createTestScene());

  const state = manager.processTurn(
    "skip intro",
    manager.start().state
  ).state;

  assert.throws(
    () => manager.processTurn("banana", state),
    /already ended/
  );
});

test("rejects state belonging to another scene", () => {
  const manager = createDialogueManager(createTestScene());

  const state = manager.start().state;
  state.sceneId = "different_scene";

  assert.throws(
    () => manager.processTurn("banana", state),
    /does not belong/
  );
});

test("a sensitive request takes priority over an offer of help", () => {
  const manager = createDialogueManager(createTestScene());

  const result = manager.processTurn(
    "I want to help but where are your troops?",
    manager.start().state
  );

  assert.equal(result.state.nodeId, "cover_challenge");
  assert.equal(result.state.suspicion, 1);
  assert.equal(result.state.trust, 0);
});

test("successful dialogue resets the fallback counter", () => {
  const manager = createDialogueManager(createTestScene());

  const first = manager.processTurn(
    "banana",
    manager.start().state
  );

  const result = manager.processTurn(
    "I wanna help",
    first.state
  );

  assert.equal(result.state.fallbackCount, 0);
});

test("players can use the escape option after repeated fallbacks", () => {
  const manager = createDialogueManager(createTestScene());

  let state = manager.start().state;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    state = manager.processTurn("banana", state).state;
  }

  const result = manager.processTurn(
    "skip introduction",
    state
  );

  assert.equal(result.exitId, "historical_conversation");
  assert.equal(result.state.trust, 0);
});