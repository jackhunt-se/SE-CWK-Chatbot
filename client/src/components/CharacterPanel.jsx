import cheNeutral from "../assets/che/che-neutral.png";
import cheReceptive from "../assets/che/che-receptive.png";
import cheGuarded from "../assets/che/che-guarded.png";
import cheStern from "../assets/che/che-stern.png";
import cheExposed from "../assets/che/che-exposed.png";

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
export default function CharacterPanel({ gameState }) {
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
