import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001/api/chat";

const INITIAL_STATE = {
  suspicion: 0,
  trust: 0,
  clueCount: 0,
  ending: null,
};

/**
 * Displays mission progress using three consistent indicators.
 *
 * Cover risk reaches maximum when the player's identity is exposed,
 * even if the numerical suspicion threshold was not reached.
 *
 * @param {{ gameState: object }} props - Public gameplay state.
 * @returns {import("react").JSX.Element} Gameplay HUD.
 */
function GameStatus({ gameState }) {
  const suspicion = Math.min(
    3,
    Math.max(0, gameState.suspicion ?? 0)
  );

  const exposed = gameState.ending === "captured";
  const coverRisk = exposed ? 3 : suspicion;
  const trust = gameState.trust >= 1 ? 1 : 0;
  const intelligence = Math.min(
    2,
    Math.max(0, gameState.clueCount ?? 0)
  );

  const metrics = [
    {
      id: "risk",
      label: "Cover risk",
      value: coverRisk,
      max: 3,
      status: exposed
        ? "Exposed"
        : ["Clear", "Guarded", "Critical", "Exposed"][coverRisk],
    },
    {
      id: "trust",
      label: "Trust",
      value: trust,
      max: 1,
      status: trust ? "Established" : "Unproven",
    },
    {
      id: "intel",
      label: "Intelligence",
      value: intelligence,
      max: 2,
      status: `${intelligence} / 2`,
    },
  ];

  return (
    <div className="mission-hud">
      {metrics.map((metric) => (
        <div
          className={`mission-hud__item mission-hud__item--${metric.id}`}
          key={metric.id}
        >
          <div className="mission-hud__heading">
            <span>{metric.label}</span>
            <strong>{metric.status}</strong>
          </div>

          <div
            className="mission-hud__track"
            role="meter"
            aria-label={metric.label}
            aria-valuemin={0}
            aria-valuemax={metric.max}
            aria-valuenow={metric.value}
            aria-valuetext={metric.status}
          >
            <div
              className="mission-hud__fill"
              style={{
                width: `${(metric.value / metric.max) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Determines the character panel's visual tone from public game state.
 *
 * Suspicion takes priority over trust because the player may have
 * earned Che's confidence while also behaving suspiciously.
 *
 * @param {object} gameState - Public gameplay state.
 * @returns {{ id: string, label: string }} Visual tone.
 */
function getCharacterMood(gameState) {
  if (gameState.ending === "captured") {
    return {
      id: "exposed",
      label: "Cover exposed",
    };
  }

  if (gameState.suspicion >= 2) {
    return {
      id: "stern",
      label: "Highly suspicious",
    };
  }

  if (gameState.suspicion >= 1) {
    return {
      id: "guarded",
      label: "Guarded",
    };
  }

  if (gameState.trust >= 1) {
    return {
      id: "receptive",
      label: "Receptive",
    };
  }

  return {
    id: "neutral",
    label: "Neutral",
  };
}

/**
 * Displays Che's portrait area and the gameplay indicators.
 *
 * @param {{ gameState: object }} props - Public gameplay state.
 * @returns {import("react").JSX.Element} Character panel.
 */
function CharacterPanel({ gameState }) {
  const mood = getCharacterMood(gameState);

  return (
    <aside
      className="character-panel"
      data-mood={mood.id}
      aria-label="Che Guevara and gameplay information"
    >
      <div className="character-panel__heading">
        <h2>
          Ernesto <span>“Che” Guevara</span>
        </h2>
        <p>Cuba · 1958</p>
      </div>

      <div
        className="portrait-frame"
        role="img"
        aria-label="Character portrait placeholder"
      >
        <span
          className="portrait-frame__star"
          aria-hidden="true"
        >
          ★
        </span>

        <span
          className="portrait-frame__name"
          aria-hidden="true"
        >
          CHE
        </span>

        <span
          className="portrait-frame__caption"
          aria-hidden="true"
        >
          Character artwork to be added
        </span>
      </div>

      <div className="character-panel__mood">
        <strong className="character-panel__mood-value">
          <span
            className="character-panel__mood-dot"
            aria-hidden="true"
          />
          {mood.label}
        </strong>
      </div>

      <GameStatus gameState={gameState} />
    </aside>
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
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);

/**
 * Keep the conversation scrolled to its newest messages.
 * Only the chat area scrolls, not the whole page.
 */
useEffect(() => {
  const messageList = messageListRef.current;

  if (messageList) {
    messageList.scrollTop = messageList.scrollHeight;
  }
}, [messages, isLoading]);

/**
 * Restore keyboard focus after a response and at mission start.
 * React must first re-enable the input after loading finishes.
 */
useEffect(() => {
  if (
    started &&
    !isLoading &&
    !isStarting &&
    !gameState.ending
  ) {
    messageInputRef.current?.focus({
      preventScroll: true,
    });
  }
}, [started, isLoading, isStarting, gameState.ending]);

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
          <h1>Operation: Red Shadow</h1>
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
          <CharacterPanel gameState={gameState} />

          <div className="chat-panel">
            <div className="chat-heading">
              <div>
                <h2>Field Conversation</h2>
                <p>
                  Ask questions carefully. Your words may affect
                  the mission.
                </p>
              </div>
            </div>

            <div
              ref={messageListRef}
              className="messages"
              aria-live="polite"
              aria-relevant="additions"
            >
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
                  ref={messageInputRef}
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