import { shapeFamilies, type ShapeSpec } from "./shapes";
import type { BucketSound } from "../audio/GestureSoundMap";

export type BucketDefinition = {
  id: string;
  label: string;
  xRatio: number;
  color: number;
  accent: number;
  sound: BucketSound;
  shapes: ShapeSpec[];
};

export const bucketDefinitions: BucketDefinition[] = [
  {
    id: "squiggles",
    label: "Squiggles",
    xRatio: 0.24,
    color: 0xff2f7a,
    accent: 0xff8a00,
    sound: "squiggles",
    shapes: shapeFamilies.squiggles,
  },
  {
    id: "rings",
    label: "Rings",
    xRatio: 0.43,
    color: 0xffd000,
    accent: 0x1557ff,
    sound: "rings",
    shapes: shapeFamilies.rings,
  },
  {
    id: "triangles",
    label: "Triangles",
    xRatio: 0.62,
    color: 0x00d66f,
    accent: 0x08cfe8,
    sound: "triangles",
    shapes: shapeFamilies.triangles,
  },
  {
    id: "dots",
    label: "Dots",
    xRatio: 0.81,
    color: 0xff7900,
    accent: 0xff2f7a,
    sound: "dots",
    shapes: shapeFamilies.dots,
  },
];
