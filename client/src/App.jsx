import { useEffect, useRef, useState } from "react";
import "./App.css";
import SuggestedReplies from "./components/SuggestedReplies.jsx";
import cheNeutral from "./assets/che/che-neutral.png";
import cheReceptive from "./assets/che/che-receptive.png";
import cheGuarded from "./assets/che/che-guarded.png";
import cheStern from "./assets/che/che-stern.png";
import cheExposed from "./assets/che/che-exposed.png";

/**
 * Maps each gameplay mood to its corresponding character portrait.
 *
 * These identifiers match the values produced by getCharacterMood().
 */
const CHE_PORTRAITS = {
  neutral: cheNeutral,
  receptive: cheReceptive,
  guarded: cheGuarded,
  stern: cheStern,
  exposed: cheExposed,
};

const API_URL = "http://localhost:3001/api/chat";

const INITIAL_STATE = {
  suspicion: 0,
  trust: 0,
  clueCount: 0,
  ending: null,
};

/**
 * Displays collected intelligence as two document icons.
 *
 * @param {{ clueCount: number }} props - Number of clues collected.
 * @returns {import("react").JSX.Element} Intelligence indicator.
 */
function IntelligenceIndicator({ clueCount = 0 }) {
  const collected = Math.min(2, Math.max(0, clueCount));

  return (
    <div
      className="intel-indicator"
      role="group"
      aria-label={`Intelligence collected: ${collected} of 2`}
    >
      <span className="intel-indicator__label">
        Intelligence
      </span>

      <span className="intel-indicator__icons" aria-hidden="true">
        {[0, 1].map((index) => (
          <span
            key={index}
            className={`intel-indicator__document ${
              index < collected ? "is-collected" : ""
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" />
              <path d="M8 13h8M8 17h6" />
            </svg>
          </span>
        ))}
      </span>

      <strong className="intel-indicator__count">
        {collected}/2
      </strong>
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
  const portraitSrc =
    CHE_PORTRAITS[mood.id] ?? CHE_PORTRAITS.neutral;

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

      <div className="portrait-frame">
        <img
          className="portrait-frame__image"
          src={portraitSrc}
          alt={`Illustrated portrait of Che Guevara - ${mood.label}`}
          width="1200"
          height="1600"
        />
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
 * Identifies meaningful gameplay changes between two API states.
 *
 * Only increases trigger feedback. A captured ending is treated as
 * maximum cover risk without changing the stored suspicion value.
 *
 * @param {object} previousState - State before the player message.
 * @param {object} nextState - State returned by Express.
 * @returns {object[]} Feedback messages to display.
 */
function getGameplayFeedback(previousState, nextState) {
  const feedback = [];

  const trustGained =
    nextState.trust - previousState.trust;

  const suspicionGained =
    nextState.suspicion - previousState.suspicion;

  const cluesGained =
    nextState.clueCount - previousState.clueCount;

  if (
    nextState.ending === "captured" &&
    previousState.ending !== "captured"
  ) {
    feedback.push({
      type: "risk",
      text: "Cover exposed",
    });
  } else if (suspicionGained > 0) {
    feedback.push({
      type: "risk",
      text: `Suspicion increased +${suspicionGained}`,
    });
  }

  if (trustGained > 0) {
    feedback.push({
      type: "trust",
      text: `Trust increased +${trustGained}`,
    });
  }

  if (cluesGained > 0) {
    feedback.push({
      type: "intel",
      text: cluesGained === 1
        ? "Intelligence acquired"
        : `${cluesGained} intelligence discoveries acquired`,
    });
  }

  return feedback;
}

/**
 * Displays the final mission outcome using the ending information
 * supplied by the V3 backend.
 *
 * @param {object} props - Ending presentation properties.
 * @returns {import("react").JSX.Element} Mission ending.
 */
function MissionEnding({
  ending,
  info,
  onRestart,
  disabled,
}) {
  return (
    <section
      className={`mission-ending mission-ending--${ending}`}
      aria-labelledby="mission-ending-title"
    >
      <h2 id="mission-ending-title">
        {info?.title ?? "Mission Ended"}
      </h2>

      <p className="mission-ending__summary">
        {info?.summary ??
          "Your mission has reached its conclusion."}
      </p>

      <div className="mission-ending__footer">
        <p>
          The conversation above contains your final
          account and historical debrief.
        </p>

        <button
          type="button"
          className="secondary-button"
          onClick={onRestart}
          disabled={disabled}
        >
          Play Again
        </button>
      </div>
    </section>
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
  const [feedback, setFeedback] = useState([]);
  const feedbackTimerRef = useRef(null);
  const feedbackIdRef = useRef(0);
  const [endingInfo, setEndingInfo] = useState(null);
  const [suggestedReplies, setSuggestedReplies] = useState([]);
  const [suggestionHint, setSuggestionHint] = useState(null);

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
 * Displays feedback briefly, replacing any previous notification.
 *
 * Each notice receives a unique ID so consecutive gameplay changes
 * can animate independently.
 *
 * @param {object[]} items - Feedback notices for the current turn.
 */
function showFeedback(items) {
  clearTimeout(feedbackTimerRef.current);

  const notices = items.map((item) => ({
    ...item,
    id: ++feedbackIdRef.current,
  }));

  setFeedback(notices);

  if (notices.length > 0) {
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback([]);
      feedbackTimerRef.current = null;
    }, 2500);
  }
}

/**
 * Clean up the notification timer when the component unmounts.
 */
useEffect(() => {
  return () => {
    clearTimeout(feedbackTimerRef.current);
  };
}, []);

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
    showFeedback([]);
    setEndingInfo(null);
    setInput("");
    setStarted(true);

    setSuggestedReplies(
      Array.isArray(data.suggestedReplies)
        ? data.suggestedReplies
        : []
    );

    setSuggestionHint(
      typeof data.suggestionHint === "string"
        ? data.suggestionHint
        : null
    );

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

      // Compare the previous gameplay state with the new server state.
      const changes = getGameplayFeedback(gameState, data.state);
      
      showFeedback(changes);
      setGameState(data.state);
      setEndingInfo(data.endingInfo ?? null);
      setInput("");

      setSuggestedReplies(
        Array.isArray(data.suggestedReplies)
          ? data.suggestedReplies
          : []
      );

      setSuggestionHint(
        typeof data.suggestionHint === "string"
          ? data.suggestionHint
          : null
      );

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
            <div
              className="game-feedback"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {feedback.map((notice) => (
                <div
                  key={notice.id}
                  className={`game-feedback__notice game-feedback__notice--${notice.type}`}
                >
                  {notice.text}
                </div>
              ))}
          </div>
            
          <div className="chat-heading">
            <div className="chat-heading__intro">
              <h2>Field Conversation</h2>
              <p>
                Ask questions carefully. Your words may affect
                the mission.
              </p>
            </div>

            <IntelligenceIndicator
              clueCount={gameState.clueCount}
            />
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
                <MissionEnding
                  ending={gameState.ending}
                  info={endingInfo}
                  onRestart={startMission}
                  disabled={isStarting || isLoading}
                />
            )}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            {!gameState.ending && (
              <SuggestedReplies
                key={`${sessionId}:${gameState.scene}:${suggestionHint ?? ""}`}
                replies={suggestedReplies}
                hint={suggestionHint}
                disabled={isLoading || isStarting}
                onChoose={(message) => {
                  setInput(message);
                  messageInputRef.current?.focus();
                }}
              />
            )}

            {!gameState.ending && (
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
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default App;