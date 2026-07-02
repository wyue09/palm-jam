import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export type Point = {
  x: number;
  y: number;
};

export type NormalizedHand = {
  id: string;
  palm: Point;
  velocity: Point;
  isPinching: boolean;
  confidence: number;
  landmarks?: NormalizedLandmark[];
};

export type InputSource = "camera" | "pointer";

export type InputFrame = {
  hands: NormalizedHand[];
  source: InputSource;
  timestampMs: number;
};

export function emptyInputFrame(timestampMs: number): InputFrame {
  return {
    hands: [],
    source: "pointer",
    timestampMs,
  };
}
