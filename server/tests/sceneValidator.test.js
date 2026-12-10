import test from "node:test";
import assert from "node:assert/strict";

import {
  SceneValidationError,
  validateScene,
} from "../src/services/sceneValidator.js";

/**
 * Creates a valid two-node story scene for validation tests.
 *
 * @returns {object} Independent scene definition.
 */
function createValidScene() {
  return {
    schemaVersion: 1,
    id: "first_encounter",
    startNodeId: "arrival",
    exits: [
      "historical_conversation",
      "captured",
    ],
    nodes: [
      {
        id: "arrival",
        message: {
          speaker: "che",
          text: "What brings you to our camp?",
          type: "fictional_reconstruction",
          sourceIds: [],
        },
        prompt: {
          id: "arrival_reason",
          expectedIntents: [
            "offer_help",
            "admit_identity",
          ],
          acceptedTopics: [
            "revolution",
          ],
        },
        transitions: [
          {
            id: "admit_identity",
            priority: 100,
            when: {
              intent: "admit_identity",
            },
            effects: [],
            next: {
              type: "exit",
              id: "captured",
            },
          },
          {
            id: "offer_help",
            priority: 50,
            when: {
              intent: "offer_help",
              negated: false,
            },
            effects: [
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
            next: {
              type: "node",
              id: "ask_motive",
            },
          },
        ],
        fallback: {
          first: "Why have you come here?",
          repeated: "Are you offering to help?",
          escape: "We can discuss the revolution instead.",
        },
      },
      {
        id: "ask_motive",
        message: {
          speaker: "che",
          text: "Why do you want to help?",
          type: "fictional_reconstruction",
          sourceIds: [],
        },
        prompt: {
          id: "explain_motives",
          expectedIntents: [
            "explain_motive",
          ],
          acceptedTopics: [
            "ideology",
          ],
        },
        transitions: [
          {
            id: "explain_motive",
            priority: 50,
            when: {
              intent: "explain_motive",
            },
            effects: [],
            next: {
              type: "exit",
              id: "historical_conversation",
            },
          },
        ],
        fallback: {
          first: "Tell me what motivates you.",
          repeated: "Have you seen people suffering?",
          escape: "We can discuss something else.",
        },
      },
    ],
  };
}

test("accepts a valid story scene", () => {
  const scene = createValidScene();

  assert.equal(validateScene(scene), scene);
});

test("rejects a missing starting node", () => {
  const scene = createValidScene();
  scene.startNodeId = "missing_node";

  assert.throws(
    () => validateScene(scene),
    /Start node does not exist/
  );
});

test("rejects unknown destination nodes", () => {
  const scene = createValidScene();

  scene.nodes[0].transitions[1].next.id = "missing_node";

  assert.throws(
    () => validateScene(scene),
    /Unknown destination node/
  );
});

test("rejects duplicate dialogue node identifiers", () => {
  const scene = createValidScene();
  scene.nodes[1].id = "arrival";

  assert.throws(
    () => validateScene(scene),
    /Duplicate node ID/
  );
});

test("rejects duplicate transition priorities", () => {
  const scene = createValidScene();

  scene.nodes[0].transitions[1].priority = 100;

  assert.throws(
    () => validateScene(scene),
    /Duplicate transition priority/
  );
});

test("rejects unknown gameplay effects", () => {
  const scene = createValidScene();

  scene.nodes[0].transitions[1].effects.push({
    type: "give_unlimited_trust",
  });

  assert.throws(
    () => validateScene(scene),
    SceneValidationError
  );
});

test("rejects unreachable dialogue nodes", () => {
  const scene = createValidScene();

  const extraNode = structuredClone(scene.nodes[1]);
  extraNode.id = "unused_node";

  scene.nodes.push(extraNode);

  assert.throws(
    () => validateScene(scene),
    /Unreachable dialogue node/
  );
});

test("rejects story paths with no possible exit", () => {
  const scene = createValidScene();

  // Remove the direct exit and turn the remaining path into a loop.
  scene.nodes[0].transitions.shift();

  scene.nodes[1].transitions[0].next = {
    type: "node",
    id: "arrival",
  };

  assert.throws(
    () => validateScene(scene),
    /No route to a scene exit/
  );
});

test("requires sources for historical quotations", () => {
  const scene = createValidScene();

  scene.nodes[0].message.type = "historical_quote";

  assert.throws(
    () => validateScene(scene),
    SceneValidationError
  );
});


test("rejects transitions without an intent or topic", () => {
  const scene = createValidScene();

  scene.nodes[0].transitions[0].when = {
    flagsAll: ["offered_help"],
  };

  assert.throws(
    () => validateScene(scene),
    /must specify an intent or topic/
  );
});