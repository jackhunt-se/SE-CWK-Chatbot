# Operation Red Shadow - Conversations with Che

Software Engineering Coursework 2026

## Project Overview

Operation Red Shadow is an interactive historical chatbot experience set in Cuba in 1958.

The player assumes the role of a fictional American intelligence operative who encounters Ernesto "Che" Guevara. Through branching conversations, the player learns about Che's life, beliefs and involvement in the Cuban Revolution while balancing trust, suspicion and the objectives of a secret mission.

The experience is fictional and uses authored dialogue rather than generative AI.

## Features

- Interactive React conversation interface.
- Node.js and Express backend.
- Team-authored JSON dialogue and deterministic conversation logic.
- Natural-language intent and topic recognition using predefined rules.
- Three connected narrative stages.
- Trust, suspicion and historical clue collection.
- Contextual dialogue, fallback responses and branching decisions.
- Three possible endings: Mission Accomplished, Change of Heart and Cover Exposed.
- Historical debrief distinguishing fiction from documented history.
- Server-managed game sessions and mission restarting.
- Automated unit, integration and HTTP API tests.

## Technologies

**Frontend:** React, Vite, JavaScript, CSS.

**Backend:** Node.js, Express, JavaScript, JSON, Ajv for JSON Schema validation.

**Development:** Visual Studio Code, Git and GitHub.

## Project Structure

```text
client/
  src/          React components, styles and application logic

server/
  src/
    app.js      Express application
    routes/     HTTP API endpoints
    services/   Session and conversation logic
    data/       Dialogue scenes, language catalogue and schemas
  tests/        Automated backend tests

docs/           Project documentation and research
```

## Installation

Install dependencies in both application directories.

```powershell
cd client
npm install

cd ../server
npm install
```

## Running the Application

Start the backend in one terminal:

```powershell
cd server
npm run dev
```

Start the frontend in another terminal:

```powershell
cd client
npm run dev
```

The frontend normally runs at `http://localhost:5173`, while the backend runs at `http://localhost:3001`.

The backend health endpoint is `http://localhost:3001/api/health`.

Both servers must be running for the chatbot to work.

## Testing

From the `server` directory:

```powershell
npm test
```

From the `client` directory:

```powershell
npm run lint
npm run build
```

Automated tests cover dialogue processing, scene validation, game progression, session handling, mission endings and API behaviour.

## Story Outcomes

Players can complete their mission by gathering sufficient historical information, change their mind after developing trust and exploring Che's motivations, or lose their cover by disclosing their identity or repeatedly pursuing sensitive information.

These outcomes belong to the fictional gameplay scenario and do not represent alternate historical facts.

## Current Limitations

- The language interpreter recognises supported topics and phrases rather than unrestricted natural-language conversation.
- Game sessions are held in server memory and do not persist across server restarts.
- The application is configured primarily for local development.
- Historical dialogue and source attribution require continued editorial review.
- The frontend's visual design and accessibility should be evaluated as part of ongoing coursework development.

## Documentation

See `docs/architecture.md` for a description of the system's components, gameplay state and API.

## Team

Ashton Goodman, Jack Hunt, Jake Hillman and Konrad Varadi.