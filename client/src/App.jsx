import { useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001/api/chat";

const INITIAL_STATE = {
  suspicion: 0,
  trust: 0,
  intelligence: [],
  ending: null,
};

const INTRODUCTION = {
  sender: "che",
  text: "You're new here. Tell me, what brings you to our camp?",
};

/**
 * Displays the current gameplay statistics.
 *
 * @param {{ gameState: object }} props - Current game state.
 * @returns {import("react").JSX.Element} Gameplay status panel.
 */
function GameStatus({ gameState }) {
  return (
    <div className="game-status">
      <div className="stat">
        <span>Suspicion</span>
        <strong>{gameState.suspicion} / 3</strong>
      </div>

      <div className="stat">
        <span>Trust</span>
        <strong>{gameState.trust}</strong>
      </div>

      <div className="stat">
        <span>Intelligence</span>
        <strong>{gameState.intelligence.length} / 2</strong>
      </div>
    </div>
  );
}

/**
 * Renders a message from the player or Che.
 *
 * @param {{ message: object, index: number }} props - Message data.
 * @returns {import("react").JSX.Element} Conversation message.
 */
function ChatMessage({ message }) {
  const isPlayer = message.sender === "player";

  return (
    <div
      className={`message ${isPlayer ? "player-message" : "che-message"}`}
    >
      <span className="message-sender">
        {isPlayer ? "You" : "Che Guevara"}
      </span>

      <p>{message.text}</p>
    </div>
  );
}

/**
 * Manages the mission interface and communication with the backend.
 *
 * @returns {import("react").JSX.Element} Main application interface.
 */
function App() {
  const [started, setStarted] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [gameState, setGameState] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  /**
   * Starts a new mission with its initial conversation state.
   */
  function startMission() {
    setGameState(INITIAL_STATE);
    setMessages([{ ...INTRODUCTION }]);
    setInput("");
    setError("");
    setStarted(true);
  }

  /**
   * Submits a player message to the conversation API.
   *
   * @param {import("react").FormEvent<HTMLFormElement>} event
   * @returns {Promise<void>}
   */
  async function sendMessage(event) {
    event.preventDefault();

    const message = input.trim();

    // Reject invalid input before making a network request.
    if (!message || message.length > 500 || isLoading || gameState.ending) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          state: gameState,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to process the message.");
      }

      const data = await response.json();

      // Validate the expected response before updating gameplay state.
      if (
        typeof data.message !== "string" ||
        typeof data.state !== "object" ||
        data.state === null ||
        Array.isArray(data.state)
      ) {
        throw new Error("The server returned an invalid response.");
      }

      // Commit the conversation turn only after a successful request.
      setMessages((previous) => [
        ...previous,
        { sender: "player", text: message },
        { sender: "che", text: data.message },
      ]);

      setGameState(data.state);
      setInput("");
    } catch {
      // Preserve the player's input so the request can be retried.
      setError("Message failed. Check the backend and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Historical Espionage Experience</p>
          <h1>PLACEHOLDER GAME NAME</h1>
          <p>Conversations with Che</p>
        </div>

        {started && (
          <button
            className="secondary-button"
            type="button"
            onClick={startMission}
            disabled={isLoading}
          >
            Restart Mission
          </button>
        )}
      </header>

      {!started ? (
        <section className="briefing-panel">
          <p className="eyebrow">CLASSIFIED - MISSION BRIEFING</p>
          <h2>Welcome to Cuba, 1958.</h2>

          <p>
            You are an undercover American intelligence operative.
            Your assignment is to speak with Ernesto "Che" Guevara,
            gather intelligence and avoid revealing your identity.
          </p>

          <p>
            Your conversations will affect Che's trust and suspicion.
            As you learn more about the revolution, you may also
            begin to question your mission.
          </p>

          <p className="historical-notice">
            This is a fictional espionage story featuring a
            reconstruction of a historical figure. The dialogue
            and alternative outcomes are not authentic quotations
            or documented events.
          </p>

          <button
            className="primary-button"
            type="button"
            onClick={startMission}
          >
            Begin Mission
          </button>
        </section>
      ) : (
        <section className="game-layout">
          <GameStatus gameState={gameState} />

          <div className="chat-panel">
            <div className="chat-heading">
              <h2>Conversation with Che</h2>
              <p>
                Ask questions carefully. Your words may affect
                the mission.
              </p>
            </div>

            <div className="messages" aria-live="polite">
              {messages.map((message, index) => (
                <ChatMessage
                  key={index}
                  message={message}
                />
              ))}

              {isLoading && (
                <p className="typing-indicator">
                  Che is responding...
                </p>
              )}
            </div>

            {gameState.ending && (
              <div className="ending-panel" role="status">
                <h3>Mission Ended</h3>
                <p>
                  {gameState.ending === "success"
                    ? "Mission accomplished."
                    : gameState.ending === "captured"
                      ? "Your cover has been exposed."
                      : "You have chosen a different path."}
                </p>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={startMission}
                >
                  Play Again
                </button>
              </div>
            )}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <form className="message-form" onSubmit={sendMessage}>
              <label htmlFor="player-message">
                Your message
              </label>

              <div className="input-row">
                <input
                  id="player-message"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Type a message to Che..."
                  maxLength={500}
                  disabled={isLoading || Boolean(gameState.ending)}
                />

                <button
                  className="primary-button"
                  type="submit"
                  disabled={
                    isLoading ||
                    !input.trim() ||
                    Boolean(gameState.ending)
                  }
                >
                  Send
                </button>
              </div>

              <span className="character-count">
                {input.length} / 500 characters
              </span>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;