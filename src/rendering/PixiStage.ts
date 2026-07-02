import { Application, Container, Graphics } from "pixi.js";
import { getDecorativeSurfaces, type DecorativeSurface } from "../content/decorations";
import { palette } from "../content/palette";

type TickHandler = (deltaMs: number, elapsedMs: number) => void;

export class PixiStage {
  readonly backgroundLayer = new Container();
  readonly bucketLayer = new Container();
  readonly shapeLayer = new Container();
  readonly handLayer = new Container();
  private readonly backgroundGraphics = new Graphics();
  private readonly host: HTMLElement;
  private readonly onTick: TickHandler;
  private app?: Application;
  private elapsedMs = 0;
  private lastBackgroundWidth = 0;
  private lastBackgroundHeight = 0;

  constructor(host: HTMLElement, onTick: TickHandler) {
    this.host = host;
    this.onTick = onTick;
  }

  async init(): Promise<void> {
    this.app = new Application();
    await this.app.init({
      resizeTo: this.host,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio, 2),
    });
    this.host.appendChild(this.app.canvas);
    this.app.stage.addChild(this.backgroundLayer, this.shapeLayer, this.bucketLayer, this.handLayer);
    this.backgroundLayer.addChild(this.backgroundGraphics);
    this.updateBackground(this.width, this.height);
    this.app.ticker.add((ticker) => {
      this.elapsedMs += ticker.elapsedMS;
      this.onTick(ticker.elapsedMS, this.elapsedMs);
    });
  }

  get width(): number {
    return this.app?.renderer.width ?? this.host.clientWidth;
  }

  get height(): number {
    return this.app?.renderer.height ?? this.host.clientHeight;
  }

  get canvas(): HTMLCanvasElement {
    if (!this.app) {
      throw new Error("Pixi stage was accessed before initialization.");
    }

    return this.app.canvas;
  }

  destroy(): void {
    this.app?.destroy(true);
  }

  updateBackground(width: number, height: number): void {
    if (
      Math.abs(width - this.lastBackgroundWidth) < 1 &&
      Math.abs(height - this.lastBackgroundHeight) < 1
    ) {
      return;
    }

    this.lastBackgroundWidth = width;
    this.lastBackgroundHeight = height;
    this.drawBackground(width, height);
  }

  private drawBackground(width: number, height: number): void {
    const graphics = this.backgroundGraphics;
    graphics.clear();

    for (let row = 0; row < 9; row += 1) {
      for (let col = 0; col < 12; col += 1) {
        graphics.circle(30 + col * 15, 70 + row * 15, 2.8).fill(palette.ink);
      }
    }

    for (let index = 0; index < 12; index += 1) {
      graphics
        .moveTo(width - 240, 120 + index * 18)
        .lineTo(width - 30, 206 + index * 18)
        .stroke({ width: 4, color: palette.blue, alpha: 0.42 });
    }

    for (let index = 0; index < 4; index += 1) {
      graphics
        .moveTo(40, height - 130 + index * 18)
        .bezierCurveTo(
          76,
          height - 148 + index * 18,
          106,
          height - 112 + index * 18,
          144,
          height - 130 + index * 18,
        )
        .bezierCurveTo(
          180,
          height - 148 + index * 18,
          212,
          height - 112 + index * 18,
          254,
          height - 130 + index * 18,
        )
        .stroke({ width: 5, color: palette.ink, alpha: 0.55 });
    }

    drawLooseDecorations(graphics, width, height);
    getDecorativeSurfaces(width, height).forEach((surface) => drawSurface(graphics, surface));
  }
}

function drawLooseDecorations(graphics: Graphics, width: number, height: number): void {
  const points = [
    { x: width * 0.15, y: height - 250, color: palette.hotPink },
    { x: width * 0.28, y: height - 160, color: palette.green },
    { x: width * 0.47, y: height - 210, color: palette.yellow },
    { x: width * 0.66, y: height - 145, color: palette.cyan },
    { x: width * 0.82, y: height - 240, color: palette.blue },
  ];

  points.forEach((point, index) => {
    graphics
      .moveTo(point.x - 13, point.y)
      .lineTo(point.x + 13, point.y)
      .moveTo(point.x, point.y - 13)
      .lineTo(point.x, point.y + 13)
      .stroke({ width: 6, color: point.color, alpha: 0.82 });

    if (index % 2 === 0) {
      graphics.circle(point.x + 52, point.y - 34, 15).stroke({ width: 5, color: palette.ink, alpha: 0.72 });
    }
  });
}

function drawSurface(graphics: Graphics, surface: DecorativeSurface): void {
  graphics.save();
  graphics.translateTransform(surface.x, surface.y);
  graphics.rotateTransform(surface.rotation ?? 0);

  switch (surface.kind) {
    case "circle":
      graphics.circle(0, 0, surface.radius ?? 40).fill(surface.color);
      drawSurfacePattern(graphics, surface);
      break;
    case "triangle": {
      const width = surface.width ?? 90;
      const height = surface.height ?? 90;
      if (surface.pattern === "triangle-dots") {
        drawDottedTriangle(graphics, width, height, surface.accent ?? palette.ink);
        break;
      }

      graphics
        .poly([0, -height / 2, width / 2, height / 2, -width / 2, height / 2])
        .fill(surface.color);
      break;
    }
    case "capsule":
      graphics
        .roundRect(
          -(surface.width ?? 120) / 2,
          -(surface.height ?? 28) / 2,
          surface.width ?? 120,
          surface.height ?? 28,
          (surface.height ?? 28) / 2,
        )
        .fill(surface.color);
      break;
    case "rectangle":
      graphics
        .roundRect(
          -(surface.width ?? 120) / 2,
          -(surface.height ?? 60) / 2,
          surface.width ?? 120,
          surface.height ?? 60,
          8,
        )
        .fill(surface.color);
      break;
  }

  graphics.restore();
}

function drawDottedTriangle(graphics: Graphics, width: number, height: number, color: number): void {
  const rows = 9;
  const rowGap = height / (rows - 1);

  for (let row = 0; row < rows; row += 1) {
    const dots = row + 2;
    const rowWidth = width * ((row + 2) / (rows + 1));
    const y = -height / 2 + row * rowGap;

    for (let col = 0; col < dots; col += 1) {
      const x = dots === 1 ? 0 : -rowWidth / 2 + (rowWidth * col) / (dots - 1);
      const radius = row % 2 === 0 ? 4.2 : 3.7;
      graphics.circle(x, y, radius).fill(color);
    }
  }
}

function drawSurfacePattern(graphics: Graphics, surface: DecorativeSurface): void {
  if (surface.pattern === "dots") {
    for (let row = -2; row <= 2; row += 1) {
      for (let col = -2; col <= 2; col += 1) {
        graphics.circle(col * 17, row * 17, 3.3).fill(surface.accent ?? palette.ink);
      }
    }
    return;
  }

  if (surface.pattern === "stripes") {
    for (let index = -5; index <= 5; index += 1) {
      graphics
        .moveTo(-95, index * 20)
        .lineTo(95, index * 20 - 80)
        .stroke({ width: 8, color: surface.accent ?? palette.ink });
    }
  }
}
