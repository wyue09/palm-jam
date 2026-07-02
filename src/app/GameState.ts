export type GameState = "landing" | "permission" | "playing" | "settling" | "ended";

export function canInteractWithStage(state: GameState): boolean {
  return state === "playing";
}

export function shouldShowEndPanel(state: GameState): boolean {
  return state === "ended";
}
