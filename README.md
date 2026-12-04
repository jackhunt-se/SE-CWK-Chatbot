# Conversations with Che

Software Engineering Coursework 2026

## Project Overview

PLACEHOLDER: Conversations with Che is a historical chatbot experience set during the Cuban Revolution.

The player takes the role of an undercover intelligence operative who must speak with Che Guevara, gather information and avoid raising suspicion.

## Current Features

- React chat interface connected to an Express backend.
- Rule-based intent recognition using structured JSON dialogue.
- Branching conversations with different responses.
- Conversation history and context tracking.
- Trust, suspicion and intelligence mechanics.
- Three possible mission endings.
- Mission restart functionality.
- Automated tests for conversation logic.

The project is still in development. Dialogue, historical content, gameplay and the interface are being improved.

## Testing

From the server directory:

node --test tests/conversationEngine.test.js

From the client directory:

npm run lint


## Technologies

- React (frontend)
- Vite (development tooling)
- Express.js (backend)
- JavaScript
- JSON (planned dialogue data)
- Git and GitHub

## Project Structure

- 'client/' - React frontend
- 'server/' - Express backend and conversation logic
- 'docs/' - Requirements, design and research documents

## Running the Application

Install dependencies separately in both the 'client'
and 'server' directories using:

    npm install

Start the frontend:

    cd client
    npm run dev

Start the backend in a separate terminal:

    cd server
    npm run dev

Frontend: http://localhost:5173

Backend health endpoint: http://localhost:3001/api/health

## Current Development Status

Initial React and Express setup complete.

Frontend and backend communication established.

Conversation design and requirements are in progress.

## Team

Ashton Goodman, Jack Hunt, Jake Hillman and Konrad Varadi.