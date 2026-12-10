# System Architecture — Operation Red Shadow

## Overview

Operation Red Shadow (Conversations with Che) is a web-based interactive historical conversation experience developed using React, Node.js, Express and JavaScript.

The player takes the role of a fictional American intelligence operative meeting Ernesto Che Guevara in Cuba in 1958.

The conversation is controlled by team-authored JSON dialogue and deterministic JavaScript rules. It does not depend on a generative AI model to produce gameplay responses.

## Architecture

The application follows a client-server architecture:

```text
React frontend
    |
    | HTTP requests (JSON)
    v
Express API
    |
    v
Session Store
    |
    v
Story Coordinator
    |
    v
Dialogue Manager
    |
    +-- Language Interpreter
    |
    +-- Validated JSON Scenes
    |
    v
State updates and story responses
```

### React Frontend

The frontend is responsible for displaying the conversation, collecting player messages, showing public gameplay statistics and allowing mission restarts.

It sends the player's message and session identifier to Express. It does not determine whether the player gains trust, collects clues or reaches an ending.

### Express API

The API is implemented in `server/src/routes/chat.js`, with the Express application configured in `server/src/app.js`.

The API validates incoming requests, retrieves the relevant game session, passes player messages to the story coordinator, saves the resulting state and returns a public response.

### Session Store

`sessionStore.js` holds game state in an in-memory JavaScript Map.

Each session receives a randomly generated UUID. Sessions expire after one hour, with their expiration renewed when updated. The store also limits the number of sessions held in memory to 500.

Restarting a mission creates a fresh session and can invalidate the previous session.

Sessions are not persisted to a database. Restarting the server therefore loses active sessions.

### Story Coordinator

`storyCoordinator.js` manages the overall narrative progression.

The three principal story stages are:

1. First encounter.
2. Historical conversation.
3. Mission decision.

The coordinator routes players between these stages, preserves progress, handles capture and produces the three possible endings.

### Dialogue Manager

`dialogueManager.js` processes individual scene nodes.

It selects eligible transitions using their conditions and priorities, applies effects and records updated game state.

Gameplay effects include changes to trust and suspicion, story flags and collectible historical clues.

Transitions generally award their effects only once, preventing repeated conversations from creating duplicate rewards.

### Language Interpreter

`languageInterpreter.js` recognises supported player intentions and historical discussion topics using `languageCatalogue.json`.

Text normalisation supports common punctuation, contractions and informal expressions.

Unrecognised or ambiguous inputs produce authored fallback responses rather than generated dialogue.

### Dialogue Data and Validation

Conversation scenes are defined in JSON under `server/src/data/scenes/`.

Reusable transition templates and fallback defaults reduce duplication in the authored data.

`sceneValidator.js` expands the compact authoring format and validates the resulting scene against the JSON Schema and additional structural checks.

Validation covers issues such as missing nodes, invalid transitions, duplicate priorities, unreachable nodes and paths without a possible exit.

## Gameplay State

The authoritative state is maintained on the server.

It includes the active scene and node, trust, suspicion, collected clues, story flags, visited nodes, previously applied transitions and ending information.

The frontend receives a limited public summary rather than the complete internal state.

## API Endpoints

### POST /api/chat/start

Creates a fresh V3 game session. The optional `previousSessionId` field supports restarting a mission.

Returns the new session ID, opening dialogue messages, public game state and story status.

### POST /api/chat

Accepts a `sessionId` and `message`, validates them and processes one conversation turn.

Returns the story response, an array of displayable messages, public game state and story status. Ending information is included when an ending is reached.

### GET /api/health

Provides a basic check that the Express server is running.

## Security and Error Handling

The API validates message types and lengths, rejects missing or unknown sessions, and limits JSON request size.

Gameplay decisions are calculated using server-stored state rather than state submitted by the frontend.

CORS is configured for the local Vite development origin.

The current application uses session identifiers to identify games, without a user authentication system. Additional controls would be needed before public production deployment, including rate limiting and an appropriate persistent session solution.

## Testing

Backend tests use Node.js's built-in test runner, including unit tests, scene tests, story integration tests and HTTP API tests.

Frontend checks use ESLint and Vite's production build.

Typical verification commands:

```powershell
# From server
npm test

# From client
npm run lint
npm run build
```

Manual playthroughs are used to verify the three endings, narrator messages, scene transitions and mission restarts.

## Historical Content

The scenario, undercover operative and dialogue are fictional reconstructions.

Historical subjects and claims must be supported by appropriate research sources. Source identifiers in dialogue data are useful for attribution, but structural scene validation does not itself verify the historical accuracy of a claim or whether a reference supports it.

The historical debrief distinguishes the fictional mission outcomes from documented events.