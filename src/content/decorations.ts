import { palette } from "./palette";

export type DecorativeSurfaceKind = "circle" | "rectangle" | "triangle" | "capsule";

export type DecorativeSurface = {
  id: string;
  kind: DecorativeSurfaceKind;
  x: number;
  y: number;
  color: number;
  accent?: number;
  radius?: number;
  width?: number;
  height?: number;
  rotation?: number;
  collider?: boolean;
  pattern?: "dots" | "stripes" | "triangle-dots" | "none";
};

export function getDecorativeSurfaces(width: number, height: number): DecorativeSurface[] {
  return [
    {
      id: "left-pink-ring",
      kind: "circle",
      x: -12,
      y: height - 96,
      radius: 132,
      color: palette.hotPink,
      accent: palette.ink,
      collider: true,
      pattern: "stripes",
    },
    {
      id: "left-yellow-dot",
      kind: "circle",
      x: 86,
      y: height - 126,
      radius: 54,
      color: palette.yellow,
      accent: palette.ink,
      collider: true,
      pattern: "dots",
    },
    {
      id: "left-dotted-triangle",
      kind: "triangle",
      x: width * 0.26,
      y: height * 0.55,
      width: 140,
      height: 122,
      rotation: -0.24,
      color: palette.paper,
      accent: palette.ink,
      collider: true,
      pattern: "triangle-dots",
    },
    {
      id: "bottom-slope",
      kind: "capsule",
      x: width * 0.32,
      y: height - 58,
      width: 180,
      height: 26,
      rotation: -0.42,
      color: palette.orange,
      accent: palette.ink,
      collider: true,
      pattern: "none",
    },
    {
      id: "middle-bumper",
      kind: "circle",
      x: width * 0.53,
      y: height - 84,
      radius: 42,
      color: palette.green,
      accent: palette.ink,
      collider: true,
      pattern: "none",
    },
    {
      id: "right-blue-slab",
      kind: "rectangle",
      x: width + 8,
      y: height - 98,
      width: 220,
      height: 112,
      rotation: -0.48,
      color: palette.blue,
      accent: palette.ink,
      collider: true,
      pattern: "none",
    },
    {
      id: "right-yellow-orb",
      kind: "circle",
      x: width - 92,
      y: height - 18,
      radius: 98,
      color: palette.yellow,
      accent: palette.ink,
      collider: true,
      pattern: "none",
    },
    {
      id: "right-pink-ramp",
      kind: "triangle",
      x: width - 22,
      y: height - 178,
      width: 190,
      height: 150,
      rotation: -0.58,
      color: palette.hotPink,
      accent: palette.ink,
      collider: true,
      pattern: "none",
    },
  ];
}
