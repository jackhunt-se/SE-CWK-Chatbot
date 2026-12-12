import { readFileSync } from "node:fs";

const suggestions = JSON.parse(
  readFileSync(new URL("../data/suggestedReplies.json", import.meta.url), "utf8")
);

/** Returns authored suggestions for the node currently awaiting input. */
export function getSuggestedReplies(state) {
  if (!state || state.ending || !state.nodeId) return [];

  const scene = suggestions[state.sceneId];
  const replies = scene?.[state.nodeId] ?? scene?._default ?? [];

  // Copy objects so callers never receive mutable catalogue entries.
  return replies.map(({ label, message }) => ({ label, message }));
}

/** Optional progress guidance, never an authorization to finish the game. */
export function getSuggestionHint(state) {
  if (!state || state.ending) return null;

  const canSubmit = state.clues.length >= 2;
  const canRefuse = state.clues.length >= 1 && state.trust >= 1;

  if (state.sceneId === "mission_decision") {
    if (canSubmit && canRefuse) {
      return "You have enough progress to choose either outcome.";
    }
    if (canSubmit) return "You have enough intelligence to submit your report.";
    if (canRefuse) return "You have enough progress to reconsider your orders.";
    return "Return to the conversation if you need more evidence or trust.";
  }

  if (
    state.sceneId === "historical_conversation" &&
    (canSubmit || canRefuse) &&
    getSuggestedReplies(state).some(({ message }) => message === "move on")
  ) {
    return "You have made enough progress to consider your orders.";
  }

  return null;
}
