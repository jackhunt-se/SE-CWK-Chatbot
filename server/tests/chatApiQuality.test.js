import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import app from "../src/app.js";
import { getSession } from "../src/services/sessionStore.js";

let server;
let apiUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  apiUrl =
    `http://127.0.0.1:${server.address().port}/api/chat`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

/**
 * Sends a JSON request to the running Express application.
 *
 * @param {string} path - Endpoint relative to /api/chat.
 * @param {object} body - Request body.
 * @returns {Promise<object>} HTTP status and parsed response.
 */
async function post(path, body) {
  const response = await fetch(`${apiUrl}${path}`, {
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
 * Creates a new, independent V3 session.
 *
 * @returns {Promise<object>} New session response.
 */
async function startSession() {
  const response = await post("/start", {});

  assert.equal(response.status, 201);

  return response.body;
}

test("malformed JSON is rejected with a JSON error", async () => {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: '{"message":',
  });

  assert.equal(response.status, 400);
  assert.equal(
    typeof (await response.json()).error,
    "string"
  );
});

test("oversized JSON request bodies are rejected", async () => {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      message: "x".repeat(11000),
    }),
  });

  assert.equal(response.status, 413);
  assert.equal(
    typeof (await response.json()).error,
    "string"
  );
});

test("invalid input never changes stored progress", async () => {
  const session = await startSession();

  const beforeState = structuredClone(
    getSession(session.sessionId)
  );

  const invalidBodies = [
    { sessionId: session.sessionId, message: 123 },
    { sessionId: session.sessionId, message: [] },
    { sessionId: session.sessionId, message: "   " },
    {
      sessionId: session.sessionId,
      message: "x".repeat(501),
    },
    { sessionId: 123, message: "hello" },
  ];

  for (const body of invalidBodies) {
    const response = await post("", body);

    assert.equal(response.status, 400);

    assert.deepEqual(
      getSession(session.sessionId),
      beforeState
    );
  }
});

test("client-supplied progress cannot overwrite server state", async () => {
  const session = await startSession();

  const response = await post("", {
    sessionId: session.sessionId,
    message: "skip introduction",

    // This is intentionally fabricated client-side progress.
    state: {
      trust: 999,
      suspicion: 0,
      clues: ["invented_clue"],
      flags: { offered_help: true },
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.state.trust, 0);
  assert.equal(response.body.state.clueCount, 0);

  assert.deepEqual(
    Object.keys(response.body.state).sort(),
    [
      "clueCount",
      "ending",
      "scene",
      "suspicion",
      "trust",
    ]
  );

  assert.deepEqual(
    getSession(session.sessionId).clues,
    []
  );
});

test("different sessions cannot share player progress", async () => {
  const first = await startSession();
  const second = await startSession();

  const firstMessage = await post("", {
    sessionId: first.sessionId,
    message: "I wanna help",
  });

  assert.equal(firstMessage.status, 200);

  const advance = await post("", {
    sessionId: first.sessionId,
    message: "People are suffering",
  });

  assert.equal(advance.status, 200);
  assert.equal(advance.body.state.trust, 1);

  assert.equal(
    getSession(second.sessionId).trust,
    0
  );

  assert.equal(
    getSession(second.sessionId).sceneId,
    "first_encounter"
  );
});

test("invalid restart IDs do not delete existing sessions", async () => {
  const session = await startSession();

  const response = await post("/start", {
    previousSessionId: 123,
  });

  assert.equal(response.status, 400);
  assert.ok(getSession(session.sessionId));
});