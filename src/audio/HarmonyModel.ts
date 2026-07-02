import type { BucketSound } from "./MemphisToyBand";

export const HARMONY_STEP_MS = 3_200;

export type HarmonyRole = "bass" | "melody" | "sparkle" | "rhythm";

type HarmonyVoicing = {
  name: string;
  bass: readonly string[];
  melody: readonly string[];
  sparkle: readonly string[];
  rhythm: readonly string[];
  release: Record<BucketSound, readonly string[]>;
};

const PROGRESSION: readonly HarmonyVoicing[] = [
  {
    name: "C6/9",
    bass: ["C2", "G2", "C3", "G3"],
    melody: ["C4", "E4", "G4", "A4", "D5", "E5", "G5", "A5"],
    sparkle: ["G4", "A4", "D5", "E5", "G5", "A5", "D6", "E6"],
    rhythm: ["C5", "G5", "A5", "D6"],
    release: {
      squiggles: ["C4", "E4", "A4", "D5"],
      rings: ["C2", "C3", "G2", "C3"],
      triangles: ["E5", "G5", "A5", "D6"],
      dots: ["C5", "G5", "A5", "D6"],
    },
  },
  {
    name: "Am7",
    bass: ["A1", "E2", "A2", "C3"],
    melody: ["A3", "C4", "E4", "G4", "A4", "C5", "E5", "G5"],
    sparkle: ["E4", "G4", "A4", "C5", "E5", "G5", "A5", "C6"],
    rhythm: ["A4", "E5", "G5", "C6"],
    release: {
      squiggles: ["A3", "C4", "E4", "A4"],
      rings: ["A1", "A2", "E2", "C3"],
      triangles: ["C5", "E5", "G5", "A5"],
      dots: ["A4", "E5", "G5", "C6"],
    },
  },
  {
    name: "F6/9",
    bass: ["F2", "C3", "F3", "C4"],
    melody: ["F3", "A3", "C4", "D4", "G4", "A4", "C5", "D5"],
    sparkle: ["C5", "D5", "G5", "A5", "C6", "D6", "G6", "A6"],
    rhythm: ["F5", "C6", "D6", "G6"],
    release: {
      squiggles: ["F3", "A3", "D4", "G4"],
      rings: ["F2", "F3", "C3", "D3"],
      triangles: ["A5", "C6", "D6", "G6"],
      dots: ["F5", "C6", "D6", "G6"],
    },
  },
  {
    name: "Gsus",
    bass: ["G1", "D2", "G2", "D3"],
    melody: ["G3", "C4", "D4", "F4", "A4", "C5", "D5", "F5"],
    sparkle: ["D5", "F5", "A5", "C6", "D6", "F6", "A6", "C7"],
    rhythm: ["G5", "D6", "F6", "A6"],
    release: {
      squiggles: ["G3", "C4", "F4", "A4"],
      rings: ["G1", "G2", "D2", "F2"],
      triangles: ["C6", "D6", "F6", "A6"],
      dots: ["G5", "D6", "F6", "A6"],
    },
  },
];

export function getHarmonyName(timestampMs: number): string {
  return getHarmony(timestampMs).name;
}

export function getHarmonyNote(
  role: HarmonyRole,
  x: number,
  width: number,
  timestampMs: number,
  spread = 0,
): string {
  const row = getHarmony(timestampMs)[role];
  const normalized = clamp01(x / Math.max(width, 1));
  const widened = role === "sparkle" ? clamp01(normalized + spread * 0.18) : normalized;
  return noteFromRow(widened, row);
}

export function getBassNoteForEnergy(energy: number, timestampMs: number): string {
  return noteFromRow(clamp01(energy), getHarmony(timestampMs).bass);
}

export function getBucketReleasePhrase(sound: BucketSound, timestampMs: number): readonly string[] {
  return getHarmony(timestampMs).release[sound];
}

export function getBucketPreviewNote(sound: BucketSound, progress: number, timestampMs: number): string {
  const role = roleForBucket(sound);
  return getHarmonyNote(role, progress, 1, timestampMs, progress);
}

function getHarmony(timestampMs: number): HarmonyVoicing {
  const index = Math.max(0, Math.floor(timestampMs / HARMONY_STEP_MS)) % PROGRESSION.length;
  return PROGRESSION[index];
}

function roleForBucket(sound: BucketSound): HarmonyRole {
  switch (sound) {
    case "rings":
      return "bass";
    case "triangles":
      return "sparkle";
    case "dots":
      return "rhythm";
    case "squiggles":
      return "melody";
  }
}

function noteFromRow(normalized: number, row: readonly string[]): string {
  const index = Math.max(0, Math.min(row.length - 1, Math.floor(clamp01(normalized) * row.length)));
  return row[index];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
