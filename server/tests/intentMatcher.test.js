import test from "node:test";
import assert from "node:assert/strict";

import {
  normaliseInput,
  resolveIntent,
} from "../src/services/intentMatcher.js";

test("normalises punctuation, casing and contractions", () => {
  assert.equal(
    normaliseInput("I DON'T believe in your cause!"),
    "i do not believe in your cause"
  );

  assert.equal(
    normaliseInput("I'm curious..."),
    "i am curious"
  );
});

test("matches complete words rather than parts of words", () => {
  const entries = [
    {
      id: "revolution",
      phrases: ["revolution"],
    },
  ];

  assert.equal(
    resolveIntent("Tell me about the revolution", entries).status,
    "matched"
  );

  assert.equal(
    resolveIntent("What is counterrevolution?", entries).status,
    "unmatched"
  );
});

test("prefers specific phrases over general phrases", () => {
  const entries = [
    {
      id: "motivation",
      phrases: ["your cause"],
    },
    {
      id: "disagreement",
      phrases: ["don't believe in your cause"],
    },
  ];

  const result = resolveIntent(
    "I don't believe in your cause",
    entries
  );

  assert.equal(result.status, "matched");
  assert.equal(result.entry.id, "disagreement");
});

test("identifies equally strong conflicting matches", () => {
  const entries = [
    {
      id: "first",
      phrases: ["tell me"],
    },
    {
      id: "second",
      phrases: ["tell me"],
    },
  ];

  const result = resolveIntent("Tell me", entries);

  assert.equal(result.status, "ambiguous");
  assert.equal(result.candidates.length, 2);
});

test("supports exclusion rules", () => {
  const entries = [
    {
      id: "support",
      phrases: ["help the people"],
      blockedBy: ["do not want to help"],
    },
  ];

  const result = resolveIntent(
    "I don't want to help the people",
    entries
  );

  assert.equal(result.status, "unmatched");
});

test("only recognises intents available in the current scene", () => {
  const arrivalRules = [
    {
      id: "supportive_arrival",
      phrases: ["i came to help"],
    },
  ];

  const result = resolveIntent(
    "Where are your troops stationed?",
    arrivalRules
  );

  assert.equal(result.status, "unmatched");
});


test("normalises common informal expressions", () => {
  const examples = [
    ["I wanna help", "i want to help"],
    ["I'm gonna leave", "i am going to leave"],
    ["Lemme explain", "let me explain"],
    ["Gimme information", "give me information"],
    ["I'm kinda curious", "i am kind of curious"],
    ["It's sorta complicated", "its sort of complicated"],
    ["I gotta go", "i got to go"],
    ["I'm tryna help", "i am trying to help"],
    ["Y'all are here", "you all are here"],
    ["I ain't convinced", "i not convinced"],
    ["Thx for helping", "thanks for helping"],
    ["I wanna know tho", "i want to know though"],
  ];

  for (const [input, expected] of examples) {
    assert.equal(
      normaliseInput(input),
      expected,
      `Failed to normalise: ${input}`
    );
  }
});

test("negative statements do not trigger supportive intents", () => {
  const entries = [
    {
      id: "support",
      phrases: ["help the people"],
      blockedBy: ["do not want to help"],
    },
  ];

  const result = resolveIntent(
    "I don't want to help the people",
    entries
  );

  assert.equal(result.status, "unmatched");
});