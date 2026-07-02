import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { describe, expect, it } from "vitest";
import type { NormalizedHand } from "../input/InputTypes";
import { getHandExpression } from "./HandExpression";

describe("getHandExpression", () => {
  it("uses pointer press as pizzicato fallback", () => {
    const expression = getHandExpression({
      id: "pointer",
      palm: { x: 100, y: 120 },
      velocity: { x: 18, y: 0 },
      isPinching: true,
      confidence: 0.85,
    });

    expect(expression.pizzicato).toBe(true);
    expect(expression.bowPressure).toBeGreaterThan(0.3);
  });

  it("maps extended camera fingers to brighter, less damped expression", () => {
    const extended = getHandExpression(makeHand(makeLandmarks("extended")));
    const curled = getHandExpression(makeHand(makeLandmarks("curled")));

    expect(extended.brightness).toBeGreaterThan(curled.brightness);
    expect(extended.harmony).toBeGreaterThan(curled.harmony);
    expect(extended.shimmer).toBeGreaterThan(curled.shimmer);
    expect(curled.damping).toBeGreaterThan(extended.damping);
  });
});

function makeHand(landmarks: NormalizedLandmark[]): NormalizedHand {
  return {
    id: "Right",
    palm: { x: 200, y: 200 },
    velocity: { x: 4, y: -2 },
    isPinching: false,
    confidence: 0.9,
    landmarks,
  };
}

function makeLandmarks(state: "extended" | "curled"): NormalizedLandmark[] {
  const landmarks = Array.from({ length: 21 }, () => point(0.5, 0.55));

  landmarks[5] = point(0.4, 0.52);
  landmarks[9] = point(0.47, 0.5);
  landmarks[13] = point(0.54, 0.5);
  landmarks[17] = point(0.6, 0.52);

  if (state === "extended") {
    landmarks[4] = point(0.34, 0.38);
    landmarks[8] = point(0.34, 0.1);
    landmarks[12] = point(0.46, 0.06);
    landmarks[16] = point(0.58, 0.08);
    landmarks[20] = point(0.7, 0.14);
    return landmarks;
  }

  landmarks[4] = point(0.41, 0.48);
  landmarks[8] = point(0.41, 0.48);
  landmarks[12] = point(0.48, 0.47);
  landmarks[16] = point(0.55, 0.48);
  landmarks[20] = point(0.6, 0.5);
  return landmarks;
}

function point(x: number, y: number): NormalizedLandmark {
  return { x, y, z: 0, visibility: 1 };
}
