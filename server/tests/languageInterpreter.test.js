import test from "node:test";
import assert from "node:assert/strict";

import {
  interpretMessage,
} from "../src/services/languageInterpreter.js";

const interestContext = {
  expectedIntents: ["express_interest"],
  acceptedTopics: [
    "revolution",
    "ideology",
    "early_life",
  ],
};

/**
 * Runs an interpretation test and verifies its expected properties.
 *
 * @param {string} name - Description of the behaviour being tested.
 * @param {string} message - Player message.
 * @param {object} context - Current conversation context.
 * @param {object} expected - Expected interpretation properties.
 */
function checkInterpretation(
  name,
  message,
  context,
  expected
) {
  test(name, () => {
    const actual = interpretMessage(message, context);

    for (const [key, value] of Object.entries(expected)) {
      assert.deepEqual(
        actual[key],
        value,
        `Incorrect ${key} for "${message}"`
      );
    }
  });
}

const cases = [
  {
    name: "recognises a short topic answer",
    message: "the revolution",
    context: interestContext,
    expected: {
      status: "matched",
      intent: "express_interest",
      topic: "revolution",
    },
  },
  {
    name: "recognises uncertain interest in a topic",
    message: "idk the revolution i guess",
    context: interestContext,
    expected: {
      status: "matched",
      intent: "express_interest",
      topic: "revolution",
      tone: "uncertain",
    },
  },
  {
    name: "recognises an informal offer of help",
    message: "I wanna help",
    expected: {
      intent: "offer_help",
      negated: false,
    },
  },
  {
    name: "recognises a negated offer of help",
    message: "I don't wanna help",
    expected: {
      intent: "offer_help",
      negated: true,
    },
  },
  {
    name: "does not confuse uncertainty with negating an offer",
    message: "I don't know, but I want to help",
    expected: {
      intent: "offer_help",
      negated: false,
    },
  },
  {
    name: "recognises an explanation of motives",
    message: "People are suffering",
    expected: {
      intent: "explain_motive",
    },
  },
  {
    name: "identifies historical questions and topics",
    message: "Where were you born?",
    expected: {
      intent: "ask_question",
      topic: "early_life",
    },
  },
  {
    name: "recognises respectful disagreement",
    message: "I don't agree with you",
    expected: {
      intent: "disagree",
    },
  },
  {
    name: "recognises sensitive questions",
    message: "Where are your troops?",
    expected: {
      intent: "probe_sensitive",
    },
  },
  {
    name: "prioritises a sensitive request over an offer of help",
    message: "I want to help, but where are your troops?",
    expected: {
      intent: "probe_sensitive",
    },
  },
  {
    name: "does not treat a denied request as a sensitive probe",
    message: "I do not want to know where your troops are",
    expected: {
      intent: "express_interest",
      negated: true,
    },
  },
  {
    name: "recognises uncertainty without a topic",
    message: "I have no idea",
    expected: {
      intent: "express_uncertainty",
      tone: "uncertain",
    },
  },
  {
    name: "recognises contextual follow-up questions",
    message: "why",
    context: {
      currentTopic: "revolution",
    },
    expected: {
      intent: "ask_followup",
    },
  },
  {
    name: "does not assume a follow-up without context",
    message: "why",
    expected: {
      status: "unmatched",
      intent: null,
    },
  },
  {
    name: "does not invent meaning for unknown messages",
    message: "banana",
    expected: {
      status: "unmatched",
      intent: null,
    },
  },
  {
    name: "identifies conflicting discussion topics",
    message: "I want to hear about your beliefs and the revolution",
    expected: {
      status: "ambiguous",
      intent: null,
    },
  },
  {
    name: "recognises explicit follow-up requests",
    message: "Tell me more",
    expected: {
      intent: "ask_followup",
    },
  },
  {
    name: "recognises an explicit request to skip",
    message: "skip introduction",
    expected: {
      intent: "skip_introduction",
    },
  },
  {
    name: "does not confuse denying identity with admitting it",
    message: "I am not a spy",
    expected: {
      intent: null,
    },
  },
  {
    name: "does not treat a negative command as a probe",
    message: "Don't tell me where your troops are",
    expected: {
      intent: null,
    },
  },
  {
    name: "does not treat lack of knowledge as a request",
    message: "I don't know where your troops are",
    expected: {
      intent: "express_uncertainty",
    },
  },
  {
    name: "handles an offer of help with an explanation",
    message: "I want to help because people are suffering",
    expected: {
      intent: "offer_help",
    },
  },
];

for (const entry of cases) {
  checkInterpretation(
    entry.name,
    entry.message,
    entry.context ?? {},
    entry.expected
  );
}

test("recognises topics using Che's own conversational wording", () => {
  const cases = [
    ["Why do you fight?", "revolution"],
    ["What do you believe?", "ideology"],
    ["the use of force", "revolutionary_methods"],
    ["political aims", "ideology"],
  ];

  for (const [input, expectedTopic] of cases) {
    const result = interpretMessage(input);

    assert.equal(result.status, "matched", input);
    assert.equal(result.topic, expectedTopic, input);
  }
});

test("recognises mission choices using the narrator's wording", () => {
  const cases = [
    ["submit your report", "submit_report"],
    ["refuse your orders", "abandon_mission"],
    ["return to the conversation", "return_to_history"],
  ];

  for (const [input, expectedIntent] of cases) {
    const result = interpretMessage(input);

    assert.equal(result.intent, expectedIntent, input);
  }
});

test("refusing a topic does not count as expressing interest", () => {
  const messages = [
    "I don't want to talk about the revolution",
    "I don't care about the revolution",
  ];

  for (const message of messages) {
    const result = interpretMessage(message);

    assert.equal(result.topic, "revolution");
    assert.equal(result.negated, true);
  }
});