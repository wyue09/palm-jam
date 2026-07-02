import { describe, expect, it } from "vitest";
import {
  bucketReleaseNotes,
  noteForPosition,
} from "./GestureSoundMap";
import { getHarmonyName, HARMONY_STEP_MS } from "./HarmonyModel";
import { bucketSounds, MEMPHIS_TOY_BAND } from "./MemphisToyBand";

describe("GestureSoundMap", () => {
  it("gives every bucket a distinct release phrase", () => {
    const phrases = bucketSounds.map((sound) => bucketReleaseNotes(sound).join(","));

    expect(new Set(phrases).size).toBe(bucketSounds.length);
  });

  it("maps bucket motion to bucket-specific note rows", () => {
    const centerNotes = bucketSounds.map((sound) => noteForPosition(50, 100, sound));

    expect(new Set(centerNotes).size).toBeGreaterThan(1);
  });

  it("models the buckets as the Memphis Toy Band roles", () => {
    expect(MEMPHIS_TOY_BAND.squiggles.bandRole).toBe("melody");
    expect(MEMPHIS_TOY_BAND.rings.bandRole).toBe("bass-pulse");
    expect(MEMPHIS_TOY_BAND.triangles.bandRole).toBe("harmony-sparkle");
    expect(MEMPHIS_TOY_BAND.dots.bandRole).toBe("rhythm");
  });

  it("keeps every band member constrained to a small note row", () => {
    bucketSounds.forEach((sound) => {
      expect(MEMPHIS_TOY_BAND[sound].noteRow.length).toBeGreaterThanOrEqual(4);
      expect(MEMPHIS_TOY_BAND[sound].noteRow.length).toBeLessThanOrEqual(8);
    });
  });

  it("moves bucket phrases through one shared harmony progression", () => {
    expect(getHarmonyName(0)).toBe("C6/9");
    expect(getHarmonyName(HARMONY_STEP_MS)).toBe("Am7");

    const firstChordPhrases = bucketSounds.map((sound) => bucketReleaseNotes(sound, 0).join(","));
    const secondChordPhrases = bucketSounds.map((sound) => bucketReleaseNotes(sound, HARMONY_STEP_MS).join(","));

    expect(firstChordPhrases).not.toEqual(secondChordPhrases);
  });
});
