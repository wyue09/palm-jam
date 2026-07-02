import { getTwoHandControl, type TwoHandControl } from "./TwoHandControls";
import type { InputFrame, InputSource, NormalizedHand } from "../input/InputTypes";

export type GestureFrame = {
  hands: NormalizedHand[];
  primaryHand?: NormalizedHand;
  secondaryHand?: NormalizedHand;
  twoHand: TwoHandControl;
  averageSpeed: number;
  anyPinching: boolean;
  source: InputSource;
  timestampMs: number;
};

export function mapGestures(input: InputFrame): GestureFrame {
  const hands = input.hands;
  const averageSpeed =
    hands.length === 0
      ? 0
      : hands.reduce((sum, hand) => sum + Math.hypot(hand.velocity.x, hand.velocity.y), 0) /
        hands.length;

  return {
    hands,
    primaryHand: hands[0],
    secondaryHand: hands[1],
    twoHand: getTwoHandControl(hands),
    averageSpeed,
    anyPinching: hands.some((hand) => hand.isPinching),
    source: input.source,
    timestampMs: input.timestampMs,
  };
}
