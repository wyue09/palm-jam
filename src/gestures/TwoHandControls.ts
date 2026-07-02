import { distanceBetweenPoints } from "./PinchDetector";
import type { NormalizedHand } from "../input/InputTypes";

export type TwoHandControl = {
  energy: number;
  spread: number;
};

export function getTwoHandControl(hands: NormalizedHand[]): TwoHandControl {
  if (hands.length < 2) {
    return {
      energy: 0,
      spread: 0,
    };
  }

  const spread = distanceBetweenPoints(hands[0].palm, hands[1].palm);

  return {
    spread,
    energy: Math.min(1, spread / 520),
  };
}
