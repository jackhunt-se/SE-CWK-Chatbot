/**
 * Displays collected intelligence as two document icons.
 *
 * @param {{ clueCount: number }} props - Number of clues collected.
 * @returns {import("react").JSX.Element} Intelligence indicator.
 */
export default function IntelligenceIndicator({ clueCount = 0 }) {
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
