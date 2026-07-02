import { Body } from "matter-js";
import type { NormalizedHand, Point } from "../input/InputTypes";

const PALM_MAX_FORCE = 0.00034;
const PALM_FORCE_RADIUS = 220;
const JOINT_MAX_FORCE = 0.00016;
const JOINT_FORCE_RADIUS = 86;
const TIP_MAX_FORCE = 0.00028;
const TIP_FORCE_RADIUS = 118;
const VELOCITY_KICK_RADIUS = 72;

const FINGER_TIPS = new Set([4, 8, 12, 16, 20]);

export function applyHandForces(
  body: Body,
  hands: NormalizedHand[],
  width: number,
  height: number,
): void {
  hands.forEach((hand) => {
    applyPointForce(body, hand.palm, hand, PALM_FORCE_RADIUS, PALM_MAX_FORCE);

    getSkeletonPoints(hand, width, height).forEach((point) => {
      const isTip = FINGER_TIPS.has(point.index);
      applyPointForce(
        body,
        point,
        hand,
        isTip ? TIP_FORCE_RADIUS : JOINT_FORCE_RADIUS,
        isTip ? TIP_MAX_FORCE : JOINT_MAX_FORCE,
      );
    });
  });
}

function applyPointForce(
  body: Body,
  point: Point,
  hand: NormalizedHand,
  radius: number,
  maxForce: number,
): void {
  const dx = body.position.x - point.x;
  const dy = body.position.y - point.y;
  const distance = Math.max(1, Math.hypot(dx, dy));

  if (distance > radius) {
    return;
  }

  const falloff = 1 - distance / radius;
  const speed = Math.min(2.2, Math.hypot(hand.velocity.x, hand.velocity.y) / 34);
  const strength = maxForce * falloff * (0.72 + speed);
  const normal = {
    x: dx / distance,
    y: dy / distance,
  };

  Body.applyForce(body, body.position, {
    x: normal.x * strength + hand.velocity.x * maxForce * 0.08,
    y: normal.y * strength + hand.velocity.y * maxForce * 0.08,
  });

  if (distance < VELOCITY_KICK_RADIUS && speed > 0.18) {
    Body.setVelocity(body, {
      x: clamp(body.velocity.x + normal.x * falloff * 1.8 + hand.velocity.x * 0.035, -12, 12),
      y: clamp(body.velocity.y + normal.y * falloff * 1.8 + hand.velocity.y * 0.035, -12, 12),
    });
  }
}

function getSkeletonPoints(hand: NormalizedHand, width: number, height: number): Array<Point & { index: number }> {
  if (!hand.landmarks) {
    return [];
  }

  return hand.landmarks.map((landmark, index) => ({
    index,
    x: landmark.x * width,
    y: landmark.y * height,
  }));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
