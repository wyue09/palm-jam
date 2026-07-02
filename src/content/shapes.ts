import { palette } from "./palette";

export type ShapeKind =
  | "circle"
  | "ring"
  | "rectangle"
  | "triangle"
  | "diamond"
  | "capsule"
  | "squiggle"
  | "dot";

export type ShapeStyle = "solid" | "thin" | "thick" | "outline";

export type ShapeSpec = {
  kind: ShapeKind;
  color: number;
  accent?: number;
  style?: ShapeStyle;
  radius?: number;
  width?: number;
  height?: number;
  rotation?: number;
  copies?: number;
};

export const shapeFamilies: Record<string, ShapeSpec[]> = {
  squiggles: [
    { kind: "squiggle", color: palette.hotPink, style: "thick", width: 118, height: 54, copies: 3 },
    { kind: "squiggle", color: palette.orange, style: "solid", width: 104, height: 46, rotation: 0.4, copies: 3 },
    { kind: "squiggle", color: palette.cyan, style: "thin", width: 86, height: 42, rotation: -0.28, copies: 3 },
    { kind: "squiggle", color: palette.yellow, style: "thick", width: 72, height: 36, rotation: 0.62, copies: 3 },
    { kind: "squiggle", color: palette.green, style: "thin", width: 64, height: 32, rotation: -0.52, copies: 3 },
    { kind: "squiggle", color: palette.blue, style: "thick", width: 92, height: 40, rotation: -0.74, copies: 2 },
    { kind: "squiggle", color: palette.lavender, style: "thin", width: 54, height: 30, rotation: 0.86, copies: 2 },
  ],
  rings: [
    { kind: "ring", color: palette.hotPink, style: "thick", radius: 34 },
    { kind: "ring", color: palette.yellow, style: "thin", radius: 31 },
    { kind: "ring", color: palette.cyan, style: "outline", radius: 27 },
    { kind: "ring", color: palette.orange, style: "thick", radius: 24 },
    { kind: "ring", color: palette.blue, style: "thin", radius: 29 },
  ],
  triangles: [
    { kind: "triangle", color: palette.hotPink, style: "solid", width: 66, height: 66 },
    { kind: "triangle", color: palette.cyan, style: "outline", width: 58, height: 58, rotation: -0.2 },
    { kind: "triangle", color: palette.green, style: "solid", width: 62, height: 62, rotation: 0.45 },
    { kind: "triangle", color: palette.orange, style: "thin", width: 50, height: 50, rotation: -0.58 },
    { kind: "triangle", color: palette.blue, style: "thick", width: 54, height: 54, rotation: 0.22 },
  ],
  dots: [
    { kind: "dot", color: palette.ink, style: "solid", radius: 6, copies: 8 },
    { kind: "dot", color: palette.hotPink, style: "solid", radius: 10, copies: 6 },
    { kind: "dot", color: palette.yellow, style: "solid", radius: 14, copies: 5 },
    { kind: "dot", color: palette.cyan, style: "thin", radius: 18, copies: 4 },
    { kind: "dot", color: palette.orange, style: "solid", radius: 22, copies: 4 },
    { kind: "dot", color: palette.green, style: "thick", radius: 16, copies: 4 },
    { kind: "dot", color: palette.blue, style: "outline", radius: 28, copies: 3 },
    { kind: "dot", color: palette.lavender, style: "solid", radius: 34, copies: 2 },
  ],
};
