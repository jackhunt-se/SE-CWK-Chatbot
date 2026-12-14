/**
 * Displays the final mission outcome using the ending information
 * supplied by the V3 backend.
 *
 * @param {object} props - Ending presentation properties.
 * @returns {import("react").JSX.Element} Mission ending.
 */
export default function MissionEnding({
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
