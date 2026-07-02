import { Graphics, type Container } from "pixi.js";
import { bucketDefinitions, type BucketDefinition } from "../content/buckets";
import { palette } from "../content/palette";
import type { ShapeSpec } from "../content/shapes";
import type { Point } from "../input/InputTypes";

export type BucketRenderInfo = {
  bucket: BucketDefinition;
  center: Point;
  scale: number;
};

export class BucketRenderer {
  private readonly graphics = new Graphics();
  private bucketInfo = new Map<string, BucketRenderInfo>();

  constructor(layer: Container) {
    layer.addChild(this.graphics);
  }

  update(
    width: number,
    height: number,
    openedBuckets: Set<string>,
    elapsedMs: number,
    hoveredBucketId?: string,
    hoverProgress = 0,
  ): void {
    this.graphics.clear();
    this.bucketInfo.clear();

    const scale = getBucketScale(width);
    const centerY = Math.max(88, Math.min(118, height * 0.13));

    bucketDefinitions.forEach((bucket) => {
      const center = {
        x: width * bucket.xRatio,
        y: centerY,
      };
      const opened = openedBuckets.has(bucket.id);
      const activeProgress = hoveredBucketId === bucket.id ? hoverProgress : 0;
      this.bucketInfo.set(bucket.id, { bucket, center, scale });
      this.drawBucket(bucket, center, scale, elapsedMs, opened, activeProgress);
    });
  }

  findBucketAt(point: Point, openedBuckets: Set<string>): BucketDefinition | undefined {
    for (const info of this.bucketInfo.values()) {
      if (openedBuckets.has(info.bucket.id)) {
        continue;
      }

      const halfWidth = 82 * info.scale;
      const top = info.center.y - 76 * info.scale;
      const bottom = info.center.y + 104 * info.scale;

      if (
        point.x >= info.center.x - halfWidth &&
        point.x <= info.center.x + halfWidth &&
        point.y >= top &&
        point.y <= bottom
      ) {
        return info.bucket;
      }
    }

    return undefined;
  }

  getBucketReleasePoint(bucketId: string): Point {
    const info = this.bucketInfo.get(bucketId);
    return info ? { x: info.center.x, y: info.center.y + 86 * info.scale } : { x: 0, y: 0 };
  }

  private drawBucket(
    bucket: BucketDefinition,
    center: Point,
    scale: number,
    elapsedMs: number,
    opened: boolean,
    hoverProgress: number,
  ): void {
    const pulse = opened ? 0 : Math.sin(elapsedMs / 230) * 2.5;
    const alpha = opened ? 0.38 : 1;
    const latchProgress = opened ? 1 : hoverProgress;

    this.drawGlassBack(bucket, center, scale, alpha, opened);
    if (!opened) {
      this.drawBucketContents(bucket.id, center, scale, alpha);
    }
    this.drawGlassFront(bucket, center, scale, alpha);
    this.drawLatch(bucket, center, scale, latchProgress, alpha);

    if (!opened) {
      this.drawHoverAffordance(center, scale, pulse, hoverProgress);
    }
  }

  private drawGlassBack(
    bucket: BucketDefinition,
    center: Point,
    scale: number,
    alpha: number,
    opened: boolean,
  ): void {
    const radius = 72 * scale;
    this.graphics.circle(center.x, center.y, radius).fill({ color: 0xffffff, alpha: 0.24 * alpha });
    this.graphics.circle(center.x, center.y, radius).fill({ color: bucket.color, alpha: 0.16 * alpha });

    if (opened) {
      this.drawGlassArc(center, radius, -Math.PI, Math.PI * 0.43, scale, alpha);
      this.drawGlassArc(center, radius, Math.PI * 0.57, Math.PI, scale, alpha);
      return;
    }

    this.graphics.circle(center.x, center.y, radius).stroke({
      width: 2.4 * scale,
      color: palette.cyan,
      alpha: 0.68 * alpha,
    });
  }

  private drawGlassArc(center: Point, radius: number, startAngle: number, endAngle: number, scale: number, alpha: number): void {
    const segmentCount = 36;

    this.graphics.beginPath();

    for (let index = 0; index <= segmentCount; index += 1) {
      const angle = startAngle + ((endAngle - startAngle) * index) / segmentCount;
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius;

      if (index === 0) {
        this.graphics.moveTo(x, y);
      } else {
        this.graphics.lineTo(x, y);
      }
    }

    this.graphics.stroke({ width: 2.4 * scale, color: palette.cyan, alpha: 0.68 * alpha });
  }

  private drawGlassFront(bucket: BucketDefinition, center: Point, scale: number, alpha: number): void {
    this.graphics
      .circle(center.x - 28 * scale, center.y - 34 * scale, 10 * scale)
      .fill({ color: 0xffffff, alpha: 0.34 * alpha });
  }

  private drawLatch(
    bucket: BucketDefinition,
    center: Point,
    scale: number,
    progress: number,
    alpha: number,
  ): void {
    const y = center.y + 76 * scale;
    const gap = (2 + progress * 24) * scale;
    const doorWidth = 43 * scale;
    const doorHeight = 13 * scale;

    this.drawLatchDoor(center.x - gap / 2 - doorWidth / 2, y, doorWidth, doorHeight, scale, bucket.color, alpha);
    this.drawLatchDoor(center.x + gap / 2 + doorWidth / 2, y, doorWidth, doorHeight, scale, bucket.accent, alpha);
  }

  private drawLatchDoor(
    x: number,
    y: number,
    width: number,
    height: number,
    scale: number,
    color: number,
    alpha: number,
  ): void {
    this.graphics.save();
    this.graphics.translateTransform(x, y);
    this.graphics
      .roundRect(-width / 2, -height / 2, width, height, 4 * scale)
      .fill({ color, alpha: 0.88 * alpha });
    this.graphics.restore();
  }

  private drawBucketContents(bucketId: string, center: Point, scale: number, alpha: number): void {
    const bucket = bucketDefinitions.find((definition) => definition.id === bucketId);
    if (!bucket) {
      return;
    }

    getPreviewPlacements(bucketId).forEach((placement, index) => {
      const spec = bucket.shapes[(placement.specIndex ?? index) % bucket.shapes.length];
      const x = center.x + placement.x * scale;
      const y = center.y + placement.y * scale;
      const previewScale = placement.scale * scale;
      const rotation = placement.rotation ?? spec.rotation ?? 0;

      if (spec.kind === "triangle") {
        drawPreviewTriangleAbsolute(this.graphics, spec, x, y, previewScale, rotation, alpha);
        return;
      }

      if (spec.kind === "squiggle") {
        drawPreviewSquiggleAbsolute(this.graphics, spec, x, y, previewScale, rotation, alpha);
        return;
      }

      drawPreviewShape(this.graphics, spec, x, y, previewScale, rotation, alpha);
    });
  }

  private drawHoverAffordance(center: Point, scale: number, pulse: number, hoverProgress: number): void {
    const corner = 22 * scale;
    const inset = 92 * scale + pulse;
    const top = center.y - 82 * scale - pulse;
    const bottom = center.y + 92 * scale + pulse;
    const left = center.x - inset;
    const right = center.x + inset;

    [
      [left, top, left + corner, top, left, top + corner],
      [right, top, right - corner, top, right, top + corner],
      [left, bottom, left + corner, bottom, left, bottom - corner],
      [right, bottom, right - corner, bottom, right, bottom - corner],
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      this.graphics
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .moveTo(x1, y1)
        .lineTo(x3, y3)
        .stroke({ width: 5 * scale, color: palette.cyan, alpha: hoverProgress > 0 ? 0.95 : 0.35 });
    });

    if (hoverProgress > 0) {
      this.graphics
        .circle(center.x, center.y, (80 + hoverProgress * 18) * scale)
        .stroke({ width: 6 * scale, color: palette.hotPink, alpha: 0.28 + hoverProgress * 0.5 });
    }
  }
}

function getBucketScale(width: number): number {
  return Math.max(0.54, Math.min(1, (width - 36) / 760));
}

type PreviewPlacement = {
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  specIndex?: number;
};

function getPreviewPlacements(bucketId: string): PreviewPlacement[] {
  switch (bucketId) {
    case "squiggles":
      return [
        { x: -24, y: -48, scale: 0.42, rotation: -0.2, specIndex: 1 },
        { x: 20, y: -45, scale: 0.36, rotation: 0.42, specIndex: 2 },
        { x: -4, y: -34, scale: 0.42, rotation: -0.1, specIndex: 5 },
        { x: -42, y: -26, scale: 0.34, rotation: 0.66, specIndex: 4 },
        { x: 34, y: -26, scale: 0.38, rotation: -0.52, specIndex: 3 },
        { x: -18, y: -14, scale: 0.44, rotation: 0.78, specIndex: 6 },
        { x: 20, y: -10, scale: 0.46, rotation: 0.12, specIndex: 1 },
        { x: -42, y: 2, scale: 0.36, rotation: -0.46, specIndex: 2 },
        { x: 4, y: 4, scale: 0.42, rotation: -0.74, specIndex: 5 },
        { x: 38, y: 6, scale: 0.34, rotation: 0.5, specIndex: 4 },
        { x: -22, y: 20, scale: 0.4, rotation: 0.28, specIndex: 3 },
        { x: 20, y: 22, scale: 0.38, rotation: -0.56, specIndex: 6 },
        { x: -46, y: 34, scale: 0.32, rotation: 0.38, specIndex: 1 },
        { x: -4, y: 36, scale: 0.44, rotation: -0.34, specIndex: 2 },
        { x: 34, y: 38, scale: 0.36, rotation: 0.7, specIndex: 5 },
        { x: -24, y: 50, scale: 0.34, rotation: -0.62, specIndex: 4 },
        { x: 16, y: 50, scale: 0.32, rotation: 0.46, specIndex: 1 },
      ];
    case "rings":
      return [
        { x: -36, y: -40, scale: 0.48 },
        { x: 0, y: -42, scale: 0.42 },
        { x: 34, y: -34, scale: 0.46 },
        { x: -18, y: -20, scale: 0.56 },
        { x: 22, y: -16, scale: 0.5 },
        { x: -44, y: -2, scale: 0.42 },
        { x: 2, y: 4, scale: 0.58 },
        { x: 42, y: 4, scale: 0.44 },
        { x: -26, y: 24, scale: 0.52 },
        { x: 16, y: 26, scale: 0.46 },
        { x: 42, y: 34, scale: 0.36 },
        { x: -4, y: 44, scale: 0.4 },
      ];
    case "triangles":
      return [
        { x: -38, y: -36, scale: 0.48, rotation: -0.34 },
        { x: -6, y: -40, scale: 0.42, rotation: 0.22 },
        { x: 30, y: -34, scale: 0.46, rotation: -0.08 },
        { x: -22, y: -14, scale: 0.56, rotation: 0.42 },
        { x: 16, y: -14, scale: 0.5, rotation: -0.5 },
        { x: 44, y: -8, scale: 0.4, rotation: 0.3 },
        { x: -42, y: 12, scale: 0.44, rotation: -0.62 },
        { x: -4, y: 12, scale: 0.58, rotation: 0.08 },
        { x: 34, y: 18, scale: 0.48, rotation: 0.58 },
        { x: -26, y: 38, scale: 0.5, rotation: -0.16 },
        { x: 10, y: 40, scale: 0.44, rotation: 0.36 },
        { x: 44, y: 42, scale: 0.36, rotation: -0.42 },
      ];
    case "dots":
      return [
        { x: -40, y: -40, scale: 0.5 },
        { x: -12, y: -44, scale: 0.56 },
        { x: 18, y: -38, scale: 0.48 },
        { x: 42, y: -30, scale: 0.44 },
        { x: -28, y: -20, scale: 0.62 },
        { x: 2, y: -18, scale: 0.52 },
        { x: 30, y: -12, scale: 0.58 },
        { x: -46, y: 4, scale: 0.42 },
        { x: -16, y: 4, scale: 0.6 },
        { x: 14, y: 4, scale: 0.48 },
        { x: 44, y: 10, scale: 0.54 },
        { x: -34, y: 24, scale: 0.5 },
        { x: -6, y: 24, scale: 0.66 },
        { x: 26, y: 28, scale: 0.52 },
        { x: 48, y: 36, scale: 0.38 },
        { x: -44, y: 44, scale: 0.44 },
        { x: -18, y: 48, scale: 0.48 },
        { x: 18, y: 48, scale: 0.42 },
      ];
    default:
      return [];
  }
}

function drawPreviewShape(
  graphics: Graphics,
  spec: ShapeSpec,
  x: number,
  y: number,
  previewScale: number,
  rotation: number,
  alpha: number,
): void {
  graphics.save();
  graphics.translateTransform(x, y);
  graphics.rotateTransform(rotation);

  switch (spec.kind) {
    case "circle":
    case "dot":
      drawPreviewRound(graphics, spec, (spec.radius ?? 10) * previewScale, previewScale, alpha);
      break;
    case "ring":
      graphics
        .circle(0, 0, (spec.radius ?? 30) * previewScale)
        .stroke({ width: getPreviewLineWidth(spec, 9) * previewScale, color: spec.color, alpha: 0.96 * alpha });
      break;
    case "triangle":
      drawPreviewPoly(graphics, spec, [
        0,
        -((spec.height ?? 56) * previewScale) / 2,
        ((spec.width ?? 56) * previewScale) / 2,
        ((spec.height ?? 56) * previewScale) / 2,
        -((spec.width ?? 56) * previewScale) / 2,
        ((spec.height ?? 56) * previewScale) / 2,
      ], previewScale, alpha);
      break;
    case "squiggle":
      drawBucketSquiggle(
        graphics,
        0,
        0,
        (spec.width ?? 84) * previewScale,
        (spec.height ?? 42) * previewScale,
        spec.color,
        getPreviewLineWidth(spec, 13) * previewScale,
        alpha,
        0,
      );
      break;
    case "diamond":
      drawPreviewPoly(graphics, spec, [
        0,
        -((spec.height ?? 48) * previewScale) / 2,
        ((spec.width ?? 48) * previewScale) / 2,
        0,
        0,
        ((spec.height ?? 48) * previewScale) / 2,
        -((spec.width ?? 48) * previewScale) / 2,
        0,
      ], previewScale, alpha);
      break;
    case "capsule":
      drawPreviewRoundRect(
        graphics,
        spec,
        -((spec.width ?? 76) * previewScale) / 2,
        -((spec.height ?? 26) * previewScale) / 2,
        (spec.width ?? 76) * previewScale,
        (spec.height ?? 26) * previewScale,
        ((spec.height ?? 26) * previewScale) / 2,
        previewScale,
        alpha,
      );
      break;
    case "rectangle":
      drawPreviewRoundRect(
        graphics,
        spec,
        -((spec.width ?? 64) * previewScale) / 2,
        -((spec.height ?? 38) * previewScale) / 2,
        (spec.width ?? 64) * previewScale,
        (spec.height ?? 38) * previewScale,
        5 * previewScale,
        previewScale,
        alpha,
      );
      break;
  }

  graphics.restore();
}

function drawPreviewTriangleAbsolute(
  graphics: Graphics,
  spec: ShapeSpec,
  x: number,
  y: number,
  previewScale: number,
  rotation: number,
  alpha: number,
): void {
  const width = (spec.width ?? 56) * previewScale;
  const height = (spec.height ?? 56) * previewScale;
  const points = rotatePoints(
    [
      [0, -height / 2],
      [width / 2, height / 2],
      [-width / 2, height / 2],
    ],
    x,
    y,
    rotation,
  );

  if (previewShouldFill(spec)) {
    graphics.beginPath().poly(points, true).fill({ color: spec.color, alpha: 0.95 * alpha });
  }

  if (previewShouldStroke(spec)) {
    graphics.beginPath().poly(points, true).stroke({
      width: getPreviewLineWidth(spec, 4) * previewScale,
      color: spec.accent ?? spec.color,
      alpha: 0.98 * alpha,
    });
  }
}

function drawPreviewSquiggleAbsolute(
  graphics: Graphics,
  spec: ShapeSpec,
  x: number,
  y: number,
  previewScale: number,
  rotation: number,
  alpha: number,
): void {
  const width = (spec.width ?? 84) * previewScale;
  const height = (spec.height ?? 42) * previewScale;
  const points = rotatePointPairs(
    [
      [-width / 2, 0],
      [-width / 3, -height / 2],
      [-width / 7, height / 2],
      [0, 0],
      [width / 7, -height / 2],
      [width / 3, height / 2],
      [width / 2, 0],
    ],
    x,
    y,
    rotation,
  );

  graphics
    .beginPath()
    .moveTo(points[0][0], points[0][1])
    .bezierCurveTo(points[1][0], points[1][1], points[2][0], points[2][1], points[3][0], points[3][1])
    .bezierCurveTo(points[4][0], points[4][1], points[5][0], points[5][1], points[6][0], points[6][1])
    .stroke({
      width: getPreviewLineWidth(spec, 13) * previewScale,
      color: spec.color,
      alpha,
      cap: "round",
      join: "round",
    });
}

function rotatePointPairs(points: [number, number][], x: number, y: number, rotation: number): [number, number][] {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return points.map(([pointX, pointY]) => [
    x + pointX * cos - pointY * sin,
    y + pointX * sin + pointY * cos,
  ]);
}

function rotatePoints(points: [number, number][], x: number, y: number, rotation: number): number[] {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return points.flatMap(([pointX, pointY]) => [
    x + pointX * cos - pointY * sin,
    y + pointX * sin + pointY * cos,
  ]);
}

function drawPreviewRound(
  graphics: Graphics,
  spec: ShapeSpec,
  radius: number,
  previewScale: number,
  alpha: number,
): void {
  if (previewShouldFill(spec)) {
    graphics.circle(0, 0, radius).fill({ color: spec.color, alpha: 0.96 * alpha });
  }

  if (previewShouldStroke(spec)) {
    graphics.circle(0, 0, radius).stroke({
      width: getPreviewLineWidth(spec, 4) * previewScale,
      color: spec.accent ?? spec.color,
      alpha: 0.96 * alpha,
    });
  }
}

function drawPreviewPoly(
  graphics: Graphics,
  spec: ShapeSpec,
  points: number[],
  previewScale: number,
  alpha: number,
): void {
  if (previewShouldFill(spec)) {
    graphics.beginPath().poly(points, true).fill({ color: spec.color, alpha: 0.95 * alpha });
  }

  if (previewShouldStroke(spec)) {
    graphics.beginPath().poly(points, true).stroke({
      width: getPreviewLineWidth(spec, 4) * previewScale,
      color: spec.accent ?? spec.color,
      alpha: 0.98 * alpha,
    });
  }
}

function drawPreviewRoundRect(
  graphics: Graphics,
  spec: ShapeSpec,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  previewScale: number,
  alpha: number,
): void {
  if (previewShouldFill(spec)) {
    graphics.roundRect(x, y, width, height, radius).fill({ color: spec.color, alpha: 0.95 * alpha });
  }

  if (previewShouldStroke(spec)) {
    graphics.roundRect(x, y, width, height, radius).stroke({
      width: getPreviewLineWidth(spec, 4) * previewScale,
      color: spec.accent ?? spec.color,
      alpha: 0.98 * alpha,
    });
  }
}

function previewShouldFill(spec: ShapeSpec): boolean {
  return spec.style !== "outline" && spec.style !== "thin";
}

function previewShouldStroke(spec: ShapeSpec): boolean {
  return spec.style !== "solid";
}

function getPreviewLineWidth(spec: ShapeSpec, fallback: number): number {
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

function drawBucketSquiggle(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number,
  lineWidth: number,
  alpha: number,
  rotation: number,
): void {
  graphics.save();
  graphics.translateTransform(x, y);
  graphics.rotateTransform(rotation);
  graphics
    .beginPath()
    .moveTo(-width / 2, 0)
    .bezierCurveTo(-width / 3, -height / 2, -width / 7, height / 2, 0, 0)
    .bezierCurveTo(width / 7, -height / 2, width / 3, height / 2, width / 2, 0)
    .stroke({ width: lineWidth, color, alpha, cap: "round", join: "round" });
  graphics.restore();
}
