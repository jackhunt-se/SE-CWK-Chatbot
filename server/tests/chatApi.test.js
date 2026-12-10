import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import app from "../src/app.js";
import { getSession } from "../src/services/sessionStore.js";

let server;
let url;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  url =
    `http://127.0.0.1:${server.address().port}/api/chat`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) =>
      server.close(resolve)
    );
  }
});

/**
 * Sends a JSON request to the actual Express application.
 *
 * @param {string} path - Route suffix.
 * @param {object} body - JSON request body.
 * @returns {Promise<object>} HTTP status and JSON response.
 */
async function post(path, body) {
  const response = await fetch(`${url}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

/**
 * Creates and verifies a new game session.
 *
 * @returns {Promise<object>} New session response.
 */
async function start() {
  const result = await post("/start", {});

  assert.equal(result.status, 201);

  return result.body;
}

/**
 * Plays several messages through the HTTP API.
 *
 * @param {string} sessionId - Active session identifier.
 * @param {...string} messages - Player messages.
 * @returns {Promise<object>} Final API response.
 */
async function play(sessionId, ...messages) {
  let result;

  for (const message of messages) {
    result = await post("", { sessionId, message });
    assert.equal(result.status, 200);
  }

  return result.body;
}

test("API starts V3 without exposing internal state", async () => {
  const session = await start();

  assert.equal(session.state.scene, "first_encounter");
  assert.equal(session.state.trust, 0);
  assert.equal(session.state.clueCount, 0);
  assert.equal(session.messages[0].sender, "che");
  assert.match(
    session.messages[0].text,
    /what brings you/i
  );

  assert.equal(session.status, "active");
  assert.equal(session.state.flags, undefined);
  assert.equal(
    session.state.appliedTransitionIds,
    undefined
  );

  assert.equal(
    getSession(session.sessionId).stateVersion,
    3
  );
});

test("API preserves trust and scene transition messages", async () => {
  const session = await start();

  const result = await play(
    session.sessionId,
    "I wanna help",
    "People are suffering"
  );

  assert.equal(
    result.state.scene,
    "historical_conversation"
  );
  assert.equal(result.state.trust, 1);
  assert.equal(result.messages.length, 2);
  assert.equal(typeof result.message, "string");
});

test("API supports a complete mission-success playthrough", async () => {
  const session = await start();

  const result = await play(
    session.sessionId,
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
  assert.equal(result.state.clueCount, 2);
  assert.equal(result.messages.length, 3);
  assert.equal(
    result.messages.at(-1).sender,
    "narrator"
  );
  assert.equal(
    result.endingInfo.title,
    "Mission Accomplished"
  );
});

test("invalid messages leave the session unchanged", async () => {
  const session = await start();

  const snapshot = structuredClone(
    getSession(session.sessionId)
  );

  const invalid = await post("", {
    sessionId: session.sessionId,
    message: "   ",
  });

  assert.equal(invalid.status, 400);
  assert.deepEqual(
    getSession(session.sessionId),
    snapshot
  );

  const oversize = await post("", {
    sessionId: session.sessionId,
    message: "x".repeat(501),
  });

  assert.equal(oversize.status, 400);
  assert.deepEqual(
    getSession(session.sessionId),
    snapshot
  );
});

test("unknown sessions and restarts are handled correctly", async () => {
  const session = await start();

  const invalid = await post("", {
    sessionId: "not-a-session",
    message: "hello",
  });

  assert.equal(invalid.status, 404);

  const restarted = await post("/start", {
    previousSessionId: session.sessionId,
  });

  assert.equal(restarted.status, 201);
  assert.notEqual(
    restarted.body.sessionId,
    session.sessionId
  );

  assert.equal(getSession(session.sessionId), null);
  assert.equal(
    restarted.body.state.scene,
    "first_encounter"
  );
});

test("completed sessions cannot change gameplay progress", async () => {
  const session = await start();

  const ended = await play(
    session.sessionId,
    "I am a spy"
  );

  assert.equal(ended.state.ending, "captured");

  const repeated = await play(
    session.sessionId,
    "I wanna help"
  );

  assert.equal(repeated.state.ending, "captured");
  assert.equal(repeated.state.trust, 0);
});