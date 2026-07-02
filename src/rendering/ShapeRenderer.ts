import { Graphics, type Container } from "pixi.js";
import type { ShapeSpec } from "../content/shapes";
import type { PhysicsShape } from "../physics/ShapeBodies";

export class ShapeRenderer {
  private readonly layer: Container;
  private readonly graphicsById = new Map<string, Graphics>();

  constructor(layer: Container) {
    this.layer = layer;
  }

  sync(shapes: PhysicsShape[]): void {
    const currentIds = new Set(shapes.map((shape) => shape.id));

    for (const [id, graphic] of this.graphicsById) {
      if (!currentIds.has(id)) {
        this.layer.removeChild(graphic);
        graphic.destroy();
        this.graphicsById.delete(id);
      }
    }

    shapes.forEach((shape) => {
      let graphic = this.graphicsById.get(shape.id);

      if (!graphic) {
        graphic = new Graphics();
        drawShape(graphic, shape.spec);
        this.graphicsById.set(shape.id, graphic);
        this.layer.addChild(graphic);
      }

      graphic.position.set(shape.body.position.x, shape.body.position.y);
      graphic.rotation = shape.body.angle;
    });
  }

  clear(): void {
    this.graphicsById.forEach((graphic) => {
      this.layer.removeChild(graphic);
      graphic.destroy();
    });
    this.graphicsById.clear();
  }
}

function drawShape(graphic: Graphics, spec: ShapeSpec): void {
  graphic.clear();

  switch (spec.kind) {
    case "circle":
      drawRoundGraphic(graphic, spec, spec.radius ?? 28);
      break;
    case "dot":
      drawRoundGraphic(graphic, spec, spec.radius ?? 10);
      break;
    case "ring":
      graphic
        .circle(0, 0, spec.radius ?? 30)
        .stroke({ width: getLineWidth(spec, 9), color: spec.color, alpha: 0.96 });
      break;
    case "triangle": {
      const width = spec.width ?? 56;
      const height = spec.height ?? 56;
      drawStyledPoly(graphic, spec, [
        0,
        -height / 2,
        width / 2,
        height / 2,
        -width / 2,
        height / 2,
      ]);
      break;
    }
    case "squiggle": {
      const width = spec.width ?? 84;
      const height = spec.height ?? 42;
      graphic
        .moveTo(-width / 2, 0)
        .bezierCurveTo(-width / 3, -height / 2, -width / 7, height / 2, 0, 0)
        .bezierCurveTo(width / 7, -height / 2, width / 3, height / 2, width / 2, 0)
        .stroke({ width: getLineWidth(spec, 13), color: spec.color, cap: "round", join: "round" });
      break;
    }
    case "diamond": {
      const width = spec.width ?? 48;
      const height = spec.height ?? 48;
      drawStyledPoly(graphic, spec, [0, -height / 2, width / 2, 0, 0, height / 2, -width / 2, 0]);
      break;
    }
    case "capsule":
      drawStyledRoundRect(
        graphic,
        spec,
        -(spec.width ?? 76) / 2,
        -(spec.height ?? 26) / 2,
        spec.width ?? 76,
        spec.height ?? 26,
        (spec.height ?? 26) / 2,
      );
      break;
    case "rectangle":
      drawStyledRoundRect(
        graphic,
        spec,
        -(spec.width ?? 64) / 2,
        -(spec.height ?? 38) / 2,
        spec.width ?? 64,
        spec.height ?? 38,
        5,
      );
      break;
  }
}

function drawRoundGraphic(graphic: Graphics, spec: ShapeSpec, radius: number): void {
  if (shouldFill(spec)) {
    graphic.circle(0, 0, radius).fill({ color: spec.color, alpha: 0.96 });
  }

  if (shouldStroke(spec)) {
    graphic.circle(0, 0, radius).stroke({
      width: getLineWidth(spec, 4),
      color: spec.accent ?? spec.color,
      alpha: 0.96,
    });
  }
}

function drawStyledPoly(graphic: Graphics, spec: ShapeSpec, points: number[]): void {
  if (shouldFill(spec)) {
    graphic.poly(points).fill({ color: spec.color, alpha: 0.95 });
  }

  if (shouldStroke(spec)) {
    graphic.poly(points).stroke({
      width: getLineWidth(spec, 4),
      color: spec.accent ?? spec.color,
      alpha: 0.98,
    });
  }
}

function drawStyledRoundRect(
  graphic: Graphics,
  spec: ShapeSpec,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  if (shouldFill(spec)) {
    graphic.roundRect(x, y, width, height, radius).fill({ color: spec.color, alpha: 0.95 });
  }

  if (shouldStroke(spec)) {
    graphic.roundRect(x, y, width, height, radius).stroke({
      width: getLineWidth(spec, 4),
      color: spec.accent ?? spec.color,
      alpha: 0.98,
    });
  }
}

function shouldFill(spec: ShapeSpec): boolean {
  return spec.style !== "outline" && spec.style !== "thin";
}

function shouldStroke(spec: ShapeSpec): boolean {
  return spec.style !== "solid";
}

function getLineWidth(spec: ShapeSpec, fallback: number): number {
  switch (spec.style) {
    case "thin":
      return Math.max(2, fallback * 0.45);
    case "outline":
      return Math.max(3, fallback * 0.75);
    case "thick":
      return fallback * 1.25;
    case "solid":
    default:
      return fallback;
  }
}
