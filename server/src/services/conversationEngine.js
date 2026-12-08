import {
  copyGameState,
  getInitialState,
} from "./gameState.js";

import { processStoryTurn } from "./storyEngine.js";

export { getInitialState };

/**
 * Processes one conversation turn without modifying the previous game state.
 *
 * @param {string} message - Player's submitted message.
 * @param {object} previousState - State from the active session.
 * @returns {{ message: string, state: object }} Response and updated state.
 */
export function processMessage(message, previousState) {
  const state = copyGameState(previousState);

  return processStoryTurn(message, state);
}