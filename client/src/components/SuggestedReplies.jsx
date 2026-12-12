import { useState } from "react";
import "./SuggestedReplies.css";

/** Optional hints that fill the existing input without sending automatically. */
export default function SuggestedReplies({ replies = [], hint = null, onChoose, disabled = false }) {
  const [expanded, setExpanded] = useState(true);

  if (replies.length === 0 && !hint) return null;

  return (
    <section className="suggested-replies" aria-label="Suggested responses">
      <button
        type="button"
        className="suggested-replies__toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
      >
        Suggested responses
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <>
          {hint && <p className="suggested-replies__hint">{hint}</p>}
          <div className="suggested-replies__options">
            {replies.map((reply) => (
              <button
                key={`${reply.message}:${reply.label}`}
                type="button"
                className={
                  hint && reply.message === "move on"
                    ? "suggested-replies__choice suggested-replies__choice--progress"
                    : "suggested-replies__choice"
                }
                disabled={disabled}
                onClick={() => onChoose(reply.message)}
              >
                {reply.label}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}