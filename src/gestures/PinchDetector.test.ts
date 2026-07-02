import { describe, expect, it } from "vitest";
import { detectPinch, distanceBetweenPoints } from "./PinchDetector";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

function landmark(x: number, y: number): NormalizedLandmark {
  return {
    x,
    y,
    z: 0,
    visibility: 1,
  };
}

describe("PinchDetector", () => {
  it("measures point distance", () => {
    expect(distanceBetweenPoints({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("detects close thumb and index tips", () => {
    const landmarks = Array.from({ length: 21 }, () => landmark(0, 0));
    landmarks[4] = landmark(0.5, 0.5);
    landmarks[8] = landmark(0.52, 0.51);

    expect(detectPinch(landmarks)).toBe(true);
  });

  it("ignores separated thumb and index tips", () => {
    const landmarks = Array.from({ length: 21 }, () => landmark(0, 0));
    landmarks[4] = landmark(0.2, 0.2);
    landmarks[8] = landmark(0.8, 0.8);

    expect(detectPinch(landmarks)).toBe(false);
  });
});
