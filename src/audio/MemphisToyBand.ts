export const bucketSounds = ["squiggles", "rings", "triangles", "dots"] as const;

export type BucketSound = (typeof bucketSounds)[number];
export type HandRole = "left" | "right" | "pointer";
export type BandRole = "melody" | "bass-pulse" | "harmony-sparkle" | "rhythm";

export type MemphisToyBandMember = {
  sound: BucketSound;
  bandRole: BandRole;
  noteRow: readonly string[];
  releasePhrase: readonly string[];
  filterAccent: number;
  hoverIntervalMs: {
    slow: number;
    fast: number;
  };
  activeLayer: {
    intervalMs: number;
    energyTightenMs: number;
  };
  collision: {
    cooldownMs: number;
    strongSpeed: number;
  };
};

export const MEMPHIS_TOY_BAND: Record<BucketSound, MemphisToyBandMember> = {
  squiggles: {
    sound: "squiggles",
    bandRole: "melody",
    noteRow: ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5"],
    releasePhrase: ["C4", "E4", "A4", "D5"],
    filterAccent: 260,
    hoverIntervalMs: { slow: 430, fast: 190 },
    activeLayer: { intervalMs: 920, energyTightenMs: 260 },
    collision: { cooldownMs: 210, strongSpeed: 8.8 },
  },
  rings: {
    sound: "rings",
    bandRole: "bass-pulse",
    noteRow: ["C2", "G2", "A2", "C3", "D3", "E3", "G3", "A3"],
    releasePhrase: ["C2", "C3", "G2", "A2"],
    filterAccent: -180,
    hoverIntervalMs: { slow: 470, fast: 230 },
    activeLayer: { intervalMs: 820, energyTightenMs: 300 },
    collision: { cooldownMs: 185, strongSpeed: 7.2 },
  },
  triangles: {
    sound: "triangles",
    bandRole: "harmony-sparkle",
    noteRow: ["G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6"],
    releasePhrase: ["E5", "G5", "C6", "E6"],
    filterAccent: 860,
    hoverIntervalMs: { slow: 360, fast: 165 },
    activeLayer: { intervalMs: 1_080, energyTightenMs: 360 },
    collision: { cooldownMs: 230, strongSpeed: 8.4 },
  },
  dots: {
    sound: "dots",
    bandRole: "rhythm",
    noteRow: ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"],
    releasePhrase: ["C5", "E5", "A5", "D6"],
    filterAccent: 540,
    hoverIntervalMs: { slow: 320, fast: 150 },
    activeLayer: { intervalMs: 980, energyTightenMs: 120 },
    collision: { cooldownMs: 160, strongSpeed: 7.6 },
  },
};

export const BASS_ENERGY_NOTES = ["C2", "G2", "A2", "C3"] as const;

export function getBandMember(sound: BucketSound): MemphisToyBandMember {
  return MEMPHIS_TOY_BAND[sound];
}
