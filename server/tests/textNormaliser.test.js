import test from "node:test";
import assert from "node:assert/strict";

import {
  normaliseInput,
} from "../src/services/textNormaliser.js";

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

test("returns empty text for invalid inputs", () => {
  for (const value of [undefined, null, 42, {}, []]) {
    assert.equal(normaliseInput(value), "");
  }
});

test("normalises Unicode and repeated whitespace", () => {
  assert.equal(
    normaliseInput("ＣＨＥ　 𝗚𝘂𝗲𝘃𝗮𝗿𝗮!!!"),
    "che guevara"
  );

  assert.equal(
    normaliseInput("  Why\n\n   Cuba?  "),
    "why cuba"
  );
});