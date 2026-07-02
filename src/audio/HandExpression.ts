import type { NormalizedHand } from "../input/InputTypes";

export type HandExpression = {
  bowPressure: number;
  brightness: number;
  vibrato: number;
  harmony: number;
  shimmer: number;
  damping: number;
  spread: number;
  pizzicato: boolean;
};

const THUMB_TIP = 4;
const INDEX_TIP = 8;
const MIDDLE_TIP = 12;
const RING_TIP = 16;
const PINKY_TIP = 20;
const INDEX_BASE = 5;
const MIDDLE_BASE = 9;
const RING_BASE = 13;
const PINKY_BASE = 17;

export function getHandExpression(hand: NormalizedHand): HandExpression {
  const speed = Math.hypot(hand.velocity.x, hand.velocity.y);
  const motion = clamp01(speed / 72);

  if (!hand.landmarks || hand.landmarks.length < 21) {
    return {
      bowPressure: clamp01(0.28 + motion * 0.72),
      brightness: clamp01(0.42 + motion * 0.26),
      vibrato: clamp01(0.2 + motion * 0.38),
      harmony: clamp01(0.24 + motion * 0.22),
      shimmer: clamp01(0.16 + motion * 0.32),
      damping: hand.isPinching ? 0.42 : 0.18,
      spread: clamp01(0.32 + motion * 0.34),
      pizzicato: hand.isPinching,
    };
  }

  const landmarks = hand.landmarks;
  const palmSpan = Math.max(distance(landmarks[INDEX_BASE], landmarks[PINKY_BASE]), 0.035);
  const indexExtension = fingerExtension(landmarks[INDEX_BASE], landmarks[INDEX_TIP], palmSpan, 1.55);
  const middleExtension = fingerExtension(landmarks[MIDDLE_BASE], landmarks[MIDDLE_TIP], palmSpan, 1.65);
  const ringExtension = fingerExtension(landmarks[RING_BASE], landmarks[RING_TIP], palmSpan, 1.55);
  const pinkyExtension = fingerExtension(landmarks[PINKY_BASE], landmarks[PINKY_TIP], palmSpan, 1.42);
  const spread = fingerSpread(landmarks, palmSpan);
  const curl = clamp01(1 - (indexExtension + middleExtension + ringExtension + pinkyExtension) / 4);
  const thumbToIndex = distance(landmarks[THUMB_TIP], landmarks[INDEX_TIP]);

  return {
    bowPressure: clamp01(0.18 + motion * 0.52 + spread * 0.28),
    brightness: clamp01(0.16 + indexExtension * 0.72 + motion * 0.12),
    vibrato: clamp01(0.08 + middleExtension * 0.66 + spread * 0.18),
    harmony: clamp01(0.1 + ringExtension * 0.78 + spread * 0.12),
    shimmer: clamp01(0.08 + pinkyExtension * 0.82 + spread * 0.18),
    damping: clamp01(curl * 0.78 + (hand.isPinching ? 0.16 : 0)),
    spread,
    pizzicato: hand.isPinching || thumbToIndex < palmSpan * 0.52,
  };
}

function fingerExtension(
  base: { x: number; y: number },
  tip: { x: number; y: number },
  palmSpan: number,
  scale: number,
): number {
  return clamp01(distance(base, tip) / (palmSpan * scale));
}

function fingerSpread(landmarks: NonNullable<NormalizedHand["landmarks"]>, palmSpan: number): number {
  const spreadDistance =
    distance(landmarks[INDEX_TIP], landmarks[MIDDLE_TIP]) +
    distance(landmarks[MIDDLE_TIP], landmarks[RING_TIP]) +
    distance(landmarks[RING_TIP], landmarks[PINKY_TIP]);

  return clamp01(spreadDistance / (palmSpan * 2.3));
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
