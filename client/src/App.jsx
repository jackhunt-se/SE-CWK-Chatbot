import { useState } from "react";
import "./App.css";
import OnlineStatus from "./components/OnlineStatus";

const API_URL = "http://localhost:3001/api/chat";

const INITIAL_STATE = {
  suspicion: 0,
  trust: 0,
  clueCount: 0,
  ending: null,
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
        <strong>{gameState.clueCount} / 2</strong>
      </div>
    </div>
  );
}

/**
 * Displays a conversation message from the player, Che or narrator.
 *
 * @param {{ message: object }} props - Message to display.
 * @returns {import("react").JSX.Element} Chat message.
 */
function ChatMessage({ message }) {
  const speakerLabels = {
    player: "You",
    che: "Che Guevara",
    narrator: "Narrator",
  };

  const speakerClasses = {
    player: "player-message",
    che: "che-message",
    narrator: "narrator-message",
  };

  const senderLabel =
    speakerLabels[message.sender] ?? "Unknown speaker";

  const messageClass =
    speakerClasses[message.sender] ?? "narrator-message";

  return (
    <div className={`message ${messageClass}`}>
      <span className="message-sender">
        {senderLabel}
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
  const [sessionId, setSessionId] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  
/**
 * Starts a new mission using a server-managed game session.
 *
 * @returns {Promise<void>}
 */
async function startMission() {
  if (isStarting || isLoading) {
    return;
  }

  setIsStarting(true);
  setError("");

  try {
    const response = await fetch(`${API_URL}/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        previousSessionId: sessionId,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to start the mission.");
    }

    const data = await response.json();

    // Validate the session information returned by the backend.
    if (
      typeof data.sessionId !== "string" ||
      typeof data.state !== "object" ||
      data.state === null ||
      Array.isArray(data.state) ||
      !Array.isArray(data.messages)
    ) {
      throw new Error("Invalid session information received.");
    }

    // Replace the previous mission only after successful creation.
    setSessionId(data.sessionId);
    setGameState(data.state);
    setMessages(data.messages);
    setInput("");
    setStarted(true);
  } catch (requestError) {
    setError(
      requestError instanceof Error
        ? requestError.message
        : "Unable to start the mission."
    );
  } finally {
    setIsStarting(false);
  }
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
    if (
      !message ||
      message.length > 500 ||
      isLoading ||
      isStarting ||
      !sessionId ||
      gameState.ending
    ) {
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
          sessionId,
        }),
      });

      if (response.status === 404) {
        throw new Error(
          "Your mission session has expired. Please restart the mission."
        );
      }

      if (!response.ok) {
        throw new Error("Unable to process the message.");
      }

      const data = await response.json();

      // Validate the expected response before updating gameplay state.
      if (
        !Array.isArray(data.messages) ||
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
        ... data.messages,
      ]);

      setGameState(data.state);
      setInput("");
    } catch (requestError) {
      // Keep the player's text available when a request fails.
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Message failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Historical Espionage Experience</p>
          <h1>Operation: Red Shadow</h1>
          <p>Mission Conversation</p>
        </div>

        {started && (
          <button
            className="secondary-button"
            type="button"
            onClick={startMission}
            disabled={isLoading || isStarting}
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

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            className="primary-button"
            type="button"
            onClick={startMission}
            disabled={isStarting}
          >
            {isStarting ? "Starting..." : "Begin Mission"}
          </button>
        </section>
      ) : (
        <section className="game-layout">
          <GameStatus gameState={gameState} />

          <div className="chat-panel">
            <div className="chat-heading">
              <div>
                <h2>Conversation with Che</h2>
                <p>
                  Ask questions carefully. Your words may affect
                  the mission.
                </p>
              </div>

              <OnlineStatus />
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
                  disabled={isStarting}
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
                  disabled={isLoading || Boolean(gameState.ending) || isStarting}
                />

                <button
                  className="primary-button"
                  type="submit"
                  disabled={
                    isLoading ||
                    !input.trim() ||
                    Boolean(gameState.ending) ||
                    isStarting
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