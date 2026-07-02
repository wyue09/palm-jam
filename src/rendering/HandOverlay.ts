import { Graphics, type Container } from "pixi.js";
import { palette } from "../content/palette";
import type { InputFrame, NormalizedHand, Point } from "../input/InputTypes";

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

export class HandOverlay {
  private readonly layer: Container;
  private readonly graphics = new Graphics();
  private trails: Point[] = [];

  constructor(layer: Container) {
    this.layer = layer;
    this.layer.addChild(this.graphics);
  }

  update(frame: InputFrame, width: number, height: number): void {
    this.graphics.clear();
    const primary = frame.hands[0];

    if (primary) {
      this.trails = [...this.trails.slice(-18), primary.palm];
    }

    this.trails.forEach((point, index) => {
      const alpha = (index + 1) / this.trails.length;
      this.graphics.circle(point.x, point.y, 10 + alpha * 22).fill({
        color: palette.hotPink,
        alpha: 0.04 * alpha,
      });
    });

    frame.hands.forEach((hand, index) => {
      const color = index === 0 ? palette.hotPink : palette.cyan;
      this.drawHand(hand, width, height, color);
    });
  }

  private drawHand(hand: NormalizedHand, width: number, height: number, color: number): void {
    this.graphics.circle(hand.palm.x, hand.palm.y, hand.isPinching ? 28 : 44).stroke({
      width: hand.isPinching ? 7 : 4,
      color,
      alpha: 0.82,
    });
    this.graphics.circle(hand.palm.x, hand.palm.y, 8).fill(palette.ink);

    if (!hand.landmarks) {
      return;
    }

    HAND_CONNECTIONS.forEach(([start, end]) => {
      const a = hand.landmarks?.[start];
      const b = hand.landmarks?.[end];

      if (a && b) {
        this.graphics
          .moveTo(a.x * width, a.y * height)
          .lineTo(b.x * width, b.y * height)
          .stroke({ width: 4, color, alpha: 0.76 });
      }
    });

    hand.landmarks.forEach((landmark, index) => {
      const radius = index === 4 || index === 8 ? 7 : 4.5;
      this.graphics.circle(landmark.x * width, landmark.y * height, radius).fill({
        color: index === 4 || index === 8 ? palette.yellow : palette.paper,
        alpha: 0.92,
      });
      this.graphics.circle(landmark.x * width, landmark.y * height, radius).stroke({
        width: 2,
        color: palette.ink,
        alpha: 0.82,
      });
    });
  }
}
