import { Bodies, type Body } from "matter-js";
import type { ShapeSpec } from "../content/shapes";

export type PhysicsShape = {
  id: string;
  bucketId: string;
  spec: ShapeSpec;
  body: Body;
};

export function createShapeBody(spec: ShapeSpec, x: number, y: number): Body {
  const options = {
    restitution: 0.96,
    friction: 0.01,
    frictionAir: 0.003,
    density: 0.0012,
  };

  switch (spec.kind) {
    case "circle":
    case "dot":
    case "ring":
      return Bodies.circle(x, y, spec.radius ?? 28, options);
    case "squiggle":
      return Bodies.rectangle(x, y, spec.width ?? 84, spec.height ?? 42, {
        ...options,
        chamfer: { radius: 18 },
      });
    case "triangle":
      return Bodies.polygon(x, y, 3, Math.max(spec.width ?? 54, spec.height ?? 54) / 2, options);
    case "diamond": {
      const body = Bodies.polygon(x, y, 4, Math.max(spec.width ?? 48, spec.height ?? 48) / 2, options);
      body.angle = Math.PI / 4;
      return body;
    }
    case "capsule":
      return Bodies.rectangle(x, y, spec.width ?? 76, spec.height ?? 26, {
        ...options,
        chamfer: { radius: (spec.height ?? 26) / 2 },
      });
    case "rectangle":
      return Bodies.rectangle(x, y, spec.width ?? 64, spec.height ?? 38, {
        ...options,
        chamfer: { radius: 5 },
      });
  }
}
