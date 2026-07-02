import {
  getBassNoteForEnergy,
  getBucketPreviewNote,
  getBucketReleasePhrase,
  getHarmonyNote,
  type HarmonyRole,
} from "./HarmonyModel";
import { getBandMember, type BucketSound } from "./MemphisToyBand";

export type { BucketSound, HandRole } from "./MemphisToyBand";

export function noteForPosition(
  x: number,
  width: number,
  sound: BucketSound = "squiggles",
  timestampMs = 0,
  spread = 0,
): string {
  return getHarmonyNote(roleForBucket(sound), x, width, timestampMs, spread);
}

export function accentNoteForPosition(
  x: number,
  width: number,
  sound: BucketSound = "triangles",
  timestampMs = 0,
  spread = 0,
): string {
  return getHarmonyNote(roleForBucket(sound), x, width, timestampMs, spread);
}

export function sparkleNoteForPosition(x: number, width: number, timestampMs = 0, spread = 0): string {
  return getHarmonyNote("sparkle", x, width, timestampMs, spread);
}

export function bassNoteForEnergy(energy: number, timestampMs = 0): string {
  return getBassNoteForEnergy(energy, timestampMs);
}

export function bucketPreviewNote(sound: BucketSound, progress: number, timestampMs = 0): string {
  return getBucketPreviewNote(sound, progress, timestampMs);
}

export function bucketReleaseNotes(sound: BucketSound, timestampMs = 0): readonly string[] {
  return getBucketReleasePhrase(sound, timestampMs);
}

export function bucketFilterAccent(sound: BucketSound): number {
  return getBandMember(sound).filterAccent;
}

export function filterForPosition(y: number, height: number, energy = 0): number {
  const normalized = 1 - Math.max(0, Math.min(1, y / Math.max(height, 1)));
  return 520 + normalized * 2_650 + clamp01(energy) * 620;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function roleForBucket(sound: BucketSound): HarmonyRole {
  const member = getBandMember(sound);

  switch (member.bandRole) {
    case "bass-pulse":
      return "bass";
    case "harmony-sparkle":
      return "sparkle";
    case "rhythm":
      return "rhythm";
    case "melody":
      return "melody";
  }
}
