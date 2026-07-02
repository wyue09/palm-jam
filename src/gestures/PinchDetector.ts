import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { Point } from "../input/InputTypes";

const THUMB_TIP = 4;
const INDEX_TIP = 8;
const DEFAULT_PINCH_THRESHOLD = 0.055;

export function distanceBetweenPoints(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function detectPinch(
  landmarks: NormalizedLandmark[],
  threshold = DEFAULT_PINCH_THRESHOLD,
): boolean {
  const thumb = landmarks[THUMB_TIP];
  const index = landmarks[INDEX_TIP];

  if (!thumb || !index) {
    return false;
  }

  return distanceBetweenPoints(thumb, index) <= threshold;
}
