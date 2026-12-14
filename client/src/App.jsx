import { useEffect, useRef, useState } from "react";
import "./App.css";
import CharacterPanel from "./components/CharacterPanel.jsx";
import ChatMessage from "./components/ChatMessage.jsx";
import IntelligenceIndicator from "./components/IntelligenceIndicator.jsx";
import MissionEnding from "./components/MissionEnding.jsx";
import SuggestedReplies from "./components/SuggestedReplies.jsx";
import MissionBriefing from "./components/MissionBriefing.jsx";

const API_URL = "http://localhost:3001/api/chat";

const INITIAL_STATE = {
  suspicion: 0,
  trust: 0,
  clueCount: 0,
  ending: null,
};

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
        <MissionBriefing
          error={error}
          isStarting={isStarting}
          onBegin={startMission}
        />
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