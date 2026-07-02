import { Body } from "matter-js";
import type { NormalizedHand, Point } from "../input/InputTypes";

const PALM_MAX_FORCE = 0.00024;
const PALM_FORCE_RADIUS = 220;
const JOINT_MAX_FORCE = 0.00012;
const JOINT_FORCE_RADIUS = 86;
const TIP_MAX_FORCE = 0.00023;
const TIP_FORCE_RADIUS = 118;
const VELOCITY_KICK_RADIUS = 72;
const SCOOP_MAX_FORCE = 0.00088;
const POINTER_SCOOP_RADIUS = 210;
const TWO_HAND_GATHER_MAX_FORCE = 0.00064;
const TWO_HAND_GATHER_RADIUS_MIN = 132;
const TWO_HAND_GATHER_RADIUS_MAX = 240;
const MAX_SHAPE_SPEED = 12.5;

const FINGER_TIPS = new Set([4, 8, 12, 16, 20]);
const FINGER_TIP_INDICES = [4, 8, 12, 16, 20];

export function applyHandForces(
  body: Body,
  hands: NormalizedHand[],
  width: number,
  height: number,
): void {
  hands.forEach((hand) => {
    const isScooping = applyScoopField(body, hand, width, height);

    if (!isScooping) {
      applyPointForce(body, hand.palm, hand, PALM_FORCE_RADIUS, PALM_MAX_FORCE);
    }

    getSkeletonPoints(hand, width, height).forEach((point) => {
      const isTip = FINGER_TIPS.has(point.index);

      if (isScooping && !isTip) {
        return;
      }

      applyPointForce(
        body,
        point,
        hand,
        (isTip ? TIP_FORCE_RADIUS : JOINT_FORCE_RADIUS) * (isScooping ? 0.72 : 1),
        (isTip ? TIP_MAX_FORCE : JOINT_MAX_FORCE) * (isScooping ? 0.32 : 1),
      );
    });
  });

  applyTwoHandGather(body, hands);
}

function applyScoopField(body: Body, hand: NormalizedHand, width: number, height: number): boolean {
  const pocket = getScoopPocket(hand, width, height);
  const dx = pocket.center.x - body.position.x;
  const dy = pocket.center.y - body.position.y;
  const distance = Math.max(1, Math.hypot(dx, dy));

  if (distance > pocket.radius) {
    return false;
  }

  const falloff = 1 - distance / pocket.radius;
  const falloffSquared = falloff * falloff;
  const speed = Math.min(1.8, handSpeed(hand) / 48);
  const pull = SCOOP_MAX_FORCE * falloffSquared * pocket.strength * (0.78 + speed * 0.48);
  const lift = hand.velocity.y < -0.35 ? Math.abs(hand.velocity.y) * SCOOP_MAX_FORCE * 0.14 * falloff : 0;

  Body.applyForce(body, body.position, {
    x: (dx / distance) * pull + hand.velocity.x * SCOOP_MAX_FORCE * 0.1 * falloff,
    y: (dy / distance) * pull + hand.velocity.y * SCOOP_MAX_FORCE * 0.1 * falloff - lift,
  });

  if (distance < pocket.radius * 0.9) {
    const attractionVelocity = Math.min(2.45, falloff * (0.82 + speed * 0.48));
    Body.setVelocity(body, {
      x: clamp(
        body.velocity.x * 0.82 + (dx / distance) * attractionVelocity + hand.velocity.x * 0.058 * falloff,
        -MAX_SHAPE_SPEED,
        MAX_SHAPE_SPEED,
      ),
      y: clamp(
        body.velocity.y * 0.82 +
          (dy / distance) * attractionVelocity +
          hand.velocity.y * 0.058 * falloff -
          (hand.velocity.y < -0.35 ? 0.85 * falloff : 0),
        -MAX_SHAPE_SPEED,
        MAX_SHAPE_SPEED,
      ),
    });
  }

  return true;
}

function applyTwoHandGather(body: Body, hands: NormalizedHand[]): void {
  if (hands.length < 2) {
    return;
  }

  const [firstHand, secondHand] = hands;
  const spread = distanceBetween(firstHand.palm, secondHand.palm);
  const radius = clamp(spread * 0.48, TWO_HAND_GATHER_RADIUS_MIN, TWO_HAND_GATHER_RADIUS_MAX);
  const nearest = nearestPointOnSegment(body.position, firstHand.palm, secondHand.palm);
  const dx = nearest.point.x - body.position.x;
  const dy = nearest.point.y - body.position.y;
  const distance = Math.max(1, Math.hypot(dx, dy));

  if (nearest.t < -0.18 || nearest.t > 1.18 || distance > radius) {
    return;
  }

  const falloff = 1 - distance / radius;
  const averageVelocity = {
    x: (firstHand.velocity.x + secondHand.velocity.x) / 2,
    y: (firstHand.velocity.y + secondHand.velocity.y) / 2,
  };
  const pull = TWO_HAND_GATHER_MAX_FORCE * falloff * falloff;

  Body.applyForce(body, body.position, {
    x: (dx / distance) * pull + averageVelocity.x * TWO_HAND_GATHER_MAX_FORCE * 0.07 * falloff,
    y: (dy / distance) * pull + averageVelocity.y * TWO_HAND_GATHER_MAX_FORCE * 0.07 * falloff,
  });

  if (distance < radius * 0.72 && handSpeed({ ...firstHand, velocity: averageVelocity }) > 0.12) {
    Body.setVelocity(body, {
      x: clamp(body.velocity.x * 0.92 + averageVelocity.x * 0.034 * falloff, -MAX_SHAPE_SPEED, MAX_SHAPE_SPEED),
      y: clamp(body.velocity.y * 0.92 + averageVelocity.y * 0.034 * falloff, -MAX_SHAPE_SPEED, MAX_SHAPE_SPEED),
    });
  }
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
      x: clamp(body.velocity.x + normal.x * falloff * 1.15 + hand.velocity.x * 0.028, -12, 12),
      y: clamp(body.velocity.y + normal.y * falloff * 1.15 + hand.velocity.y * 0.028, -12, 12),
    });
  }
}

function getScoopPocket(
  hand: NormalizedHand,
  width: number,
  height: number,
): { center: Point; radius: number; strength: number } {
  const skeletonPoints = getSkeletonPoints(hand, width, height);
  const tipPoints = FINGER_TIP_INDICES.map((index) => skeletonPoints.find((point) => point.index === index)).filter(
    (point): point is Point & { index: number } => Boolean(point),
  );

  if (tipPoints.length === 0) {
    return {
      center: hand.palm,
      radius: hand.isPinching ? POINTER_SCOOP_RADIUS * 0.82 : POINTER_SCOOP_RADIUS,
      strength: hand.isPinching ? 0.78 : 1.08,
    };
  }

  const fingerCenter = averagePoint(tipPoints);
  const spread = averageDistanceFrom(fingerCenter, tipPoints);
  const reach = distanceBetween(hand.palm, fingerCenter);
  const openness = clamp((spread + reach * 0.24) / 118, 0.45, 1.25);

  return {
    center: lerpPoint(hand.palm, fingerCenter, hand.isPinching ? 0.2 : 0.42),
    radius: clamp(134 + spread * 0.98 + reach * 0.34, 150, 282),
    strength: hand.isPinching ? 0.78 : openness * 1.22,
  };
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

function averagePoint(points: Point[]): Point {
  const total = points.reduce(
    (sum, point) => ({
      x: sum.x + point.x,
      y: sum.y + point.y,
    }),
    { x: 0, y: 0 },
  );

  return {
    x: total.x / points.length,
    y: total.y / points.length,
  };
}

function averageDistanceFrom(center: Point, points: Point[]): number {
  return points.reduce((sum, point) => sum + distanceBetween(center, point), 0) / points.length;
}

function distanceBetween(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function handSpeed(hand: NormalizedHand): number {
  return Math.hypot(hand.velocity.x, hand.velocity.y);
}

function lerpPoint(from: Point, to: Point, progress: number): Point {
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
  };
}

function nearestPointOnSegment(point: Point, start: Point, end: Point): { point: Point; t: number } {
  const segmentX = end.x - start.x;
  const segmentY = end.y - start.y;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;

  if (lengthSquared < 1) {
    return { point: start, t: 0 };
  }

  const t = ((point.x - start.x) * segmentX + (point.y - start.y) * segmentY) / lengthSquared;
  const clampedT = clamp(t, 0, 1);

  return {
    point: {
      x: start.x + segmentX * clampedT,
      y: start.y + segmentY * clampedT,
    },
    t,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
