import { Bodies } from "matter-js";
import { describe, expect, it } from "vitest";
import type { NormalizedHand } from "../input/InputTypes";
import { applyHandForces } from "./HandForces";

describe("applyHandForces", () => {
  it("lets a moving hand scoop and lift a nearby shape", () => {
    const body = Bodies.circle(500, 360, 18);
    const hand = makeHand({
      palm: { x: 500, y: 382 },
      velocity: { x: 28, y: -18 },
    });

    applyHandForces(body, [hand], 1_000, 700);

    expect(body.velocity.x).toBeGreaterThan(0.45);
    expect(body.velocity.y).toBeLessThan(-0.55);
  });

  it("gathers shapes between two moving hands", () => {
    const body = Bodies.circle(500, 354, 18);
    const leftHand = makeHand({
      id: "Left",
      palm: { x: 420, y: 340 },
      velocity: { x: 18, y: -5 },
    });
    const rightHand = makeHand({
      id: "Right",
      palm: { x: 580, y: 340 },
      velocity: { x: 18, y: -5 },
    });

    applyHandForces(body, [leftHand, rightHand], 1_000, 700);

    expect(body.force.y).toBeLessThan(0);
    expect(body.velocity.x).toBeGreaterThan(0.24);
  });
});

function makeHand(overrides: Partial<NormalizedHand>): NormalizedHand {
  return {
    id: "hand",
    palm: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    isPinching: false,
    confidence: 1,
    ...overrides,
  };
}
