import "./MissionBriefing.css";

/** Intro screen shown before the mission starts. */
export default function MissionBriefing({ error, isStarting, onBegin }) {
  return (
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
        onClick={onBegin}
        disabled={isStarting}
      >
        {isStarting ? "Starting..." : "Begin Mission"}
      </button>
    </section>
  );
}
