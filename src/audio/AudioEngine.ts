import * as Tone from "tone";
import type { GestureFrame } from "../gestures/GestureMapper";
import type { NormalizedHand } from "../input/InputTypes";
import { getHandExpression, type HandExpression } from "./HandExpression";
import { createInstruments, type InstrumentSet } from "./Instruments";
import {
  accentNoteForPosition,
  bassNoteForEnergy,
  bucketFilterAccent,
  bucketPreviewNote,
  bucketReleaseNotes,
  filterForPosition,
  noteForPosition,
  sparkleNoteForPosition,
  type BucketSound,
  type HandRole,
} from "./GestureSoundMap";
import { getBandMember } from "./MemphisToyBand";

export class AudioEngine {
  private instruments?: InstrumentSet;
  private muted = false;
  private started = false;
  private lastAccentMs = 0;
  private lastPercussionMs = 0;
  private lastEnergyPulseMs = 0;
  private lastHoverPreviewMs = 0;
  private lastCollisionMs = 0;
  private lastParamUpdateMs = 0;
  private lastHandMalletMs = 0;
  private lastHandBassMs = 0;
  private lastFilterFrequency = 0;
  private lastVolumeDb = -11;
  private hoveredBucketId?: string;
  private previousEnergy = 0;
  private activeSound: BucketSound = "squiggles";
  private lastHarmonyTimestampMs = 0;
  private readonly openedSounds = new Set<BucketSound>();
  private readonly lastPinchByHand = new Map<string, boolean>();
  private readonly lastStartTimeByVoice = new Map<string, number>();
  private readonly lastLayerPulseBySound = new Map<BucketSound, number>();

  async start(): Promise<void> {
    if (!this.instruments) {
      this.instruments = createInstruments();
      this.instruments.output.mute = this.muted;
    }

    if (!this.started) {
      await Tone.start();
      this.started = true;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.instruments) {
      this.instruments.output.mute = muted;
    }
  }

  handleGesture(gesture: GestureFrame, width: number, height: number): void {
    if (!this.started || this.muted || !this.instruments) {
      return;
    }

    if (!gesture.primaryHand) {
      this.previousEnergy = 0;
      this.lastPinchByHand.clear();
      return;
    }

    const now = gesture.timestampMs;
    this.lastHarmonyTimestampMs = now;
    const energy = gesture.twoHand.energy;
    const leadHand = this.getLeadHand(gesture, width);
    const rhythmHand = this.getRhythmHand(gesture, width);
    const filterHand = leadHand ?? rhythmHand ?? gesture.primaryHand;
    const filterFrequency = clamp(
      filterForPosition(filterHand.palm.y, height, energy) + bucketFilterAccent(this.activeSound),
      320,
      4_800,
    );

    this.updateContinuousParams(now, filterFrequency, -11 + energy * 4);

    if (this.openedSounds.size === 0) {
      this.previousEnergy = energy;
      return;
    }

    this.handleHandMallets(leadHand, rhythmHand, now, width, energy);
    this.handleActiveBucketLayers(gesture, leadHand, rhythmHand, now, width, energy);
    this.handlePinches(gesture, now, width);
    this.handleTwoHandEnergy(energy, now, filterHand.palm.x, width);
  }

  previewBucket(bucketId: string, sound: BucketSound, progress: number, timestampMs = performance.now()): void {
    if (!this.started || this.muted || !this.instruments) {
      return;
    }

    if (this.hoveredBucketId !== bucketId) {
      this.hoveredBucketId = bucketId;
      this.lastHoverPreviewMs = 0;
    }

    const now = performance.now();
    this.lastHarmonyTimestampMs = timestampMs;
    const model = getBandMember(sound);
    if (now - this.lastHoverPreviewMs < clamp(model.hoverIntervalMs.slow - progress * 170, model.hoverIntervalMs.fast, model.hoverIntervalMs.slow)) {
      return;
    }

    switch (sound) {
      case "squiggles":
        this.triggerSynth(bucketPreviewNote(sound, progress, timestampMs), progress > 0.74 ? "16n" : "32n");
        if (progress > 0.52) {
          this.triggerPluck(sparkleNoteForPosition(progress, 1, timestampMs, progress), "64n");
        }
        break;
      case "rings":
        this.triggerBass(bassNoteForEnergy(progress > 0.72 ? 0.52 : 0.18, timestampMs), progress > 0.8 ? "16n" : "32n");
        break;
      case "triangles":
        this.triggerAccent(bucketPreviewNote(sound, progress, timestampMs), "64n");
        if (progress > 0.66) {
          this.triggerAccent(sparkleNoteForPosition(progress, 1, timestampMs, progress), "64n");
        }
        break;
      case "dots":
        this.triggerPluck(bucketPreviewNote(sound, progress, timestampMs), "64n");
        if (progress > 0.42) {
          this.triggerNoise("64n");
        }
        break;
    }

    if (progress > 0.65) {
      this.triggerNoise("64n");
    }

    this.lastHoverPreviewMs = now;
  }

  triggerBucket(sound: BucketSound, timestampMs = 0): void {
    if (!this.started || this.muted || !this.instruments) {
      return;
    }

    this.activeSound = sound;
    this.lastHarmonyTimestampMs = timestampMs;
    this.openedSounds.add(sound);
    this.lastLayerPulseBySound.set(sound, timestampMs);

    const time = Tone.now();
    const notes = bucketReleaseNotes(sound, timestampMs);

    switch (sound) {
      case "squiggles":
        notes.forEach((note, index) => {
          this.triggerSynth(note, index === notes.length - 1 ? "8n" : "16n", time + index * 0.08);
        });
        this.triggerPluck(bucketPreviewNote(sound, 0.58, timestampMs), "32n", time + 0.1);
        break;
      case "rings":
        notes.forEach((note, index) => {
          this.triggerBass(note, index === 0 ? "8n" : "16n", time + index * 0.105);
        });
        this.triggerNoise("32n", time + 0.035);
        break;
      case "triangles":
        notes.forEach((note, index) => {
          this.triggerAccent(note, index === notes.length - 1 ? "16n" : "32n", time + index * 0.07);
        });
        this.triggerPluck(sparkleNoteForPosition(0.78, 1, timestampMs, 0.7), "64n", time + 0.22);
        this.triggerNoise("64n", time + 0.03);
        break;
      case "dots":
        notes.forEach((note, index) => {
          this.triggerPluck(note, "64n", time + index * 0.045);
        });
        this.triggerBass(bassNoteForEnergy(0.42, timestampMs), "32n", time + 0.02);
        this.triggerNoise("64n", time + 0.015);
        this.triggerNoise("64n", time + 0.13);
        break;
    }
  }

  triggerCollision(speed: number): void {
    if (!this.started || this.muted || !this.instruments) {
      return;
    }

    const now = performance.now();
    const model = getBandMember(this.activeSound);
    if (now - this.lastCollisionMs < model.collision.cooldownMs) {
      return;
    }

    switch (this.activeSound) {
      case "squiggles":
        this.triggerPluck(
          bucketPreviewNote(this.activeSound, speed > model.collision.strongSpeed ? 0.68 : 0.42, this.lastHarmonyTimestampMs),
          "64n",
        );
        break;
      case "rings":
        this.triggerBass(
          bassNoteForEnergy(speed > model.collision.strongSpeed ? 0.12 : 0.52, this.lastHarmonyTimestampMs),
          "32n",
        );
        break;
      case "triangles":
        this.triggerAccent(
          sparkleNoteForPosition(
            speed > model.collision.strongSpeed ? 0.82 : 0.48,
            1,
            this.lastHarmonyTimestampMs,
            0.6,
          ),
          "64n",
        );
        break;
      case "dots":
        this.triggerNoise("64n");
        if (speed > model.collision.strongSpeed) {
          this.triggerPluck(bucketPreviewNote(this.activeSound, 0.65, this.lastHarmonyTimestampMs), "64n");
        }
        break;
    }

    if (speed > model.collision.strongSpeed + 0.6) {
      this.triggerNoise("64n");
    }
    this.lastCollisionMs = now;
  }

  stop(): void {
    if (!this.instruments) {
      return;
    }

    this.instruments.synth.triggerRelease();
    this.instruments.accent.releaseAll();
    this.instruments.pluck.releaseAll();
    this.previousEnergy = 0;
    this.lastPinchByHand.clear();
  }

  resetBucketLayers(): void {
    this.activeSound = "squiggles";
    this.openedSounds.clear();
    this.lastLayerPulseBySound.clear();
    this.hoveredBucketId = undefined;
    this.lastHoverPreviewMs = 0;
  }

  private handleHandMallets(
    leadHand: NormalizedHand | undefined,
    rhythmHand: NormalizedHand | undefined,
    now: number,
    width: number,
    energy: number,
  ): void {
    if (!this.instruments) {
      return;
    }

    if (leadHand) {
      const expression = getHandExpression(leadHand);
      const note = noteForPosition(
        leadHand.palm.x,
        width,
        this.getHandLeadSound(),
        now,
        clamp01(expression.harmony * 0.7 + energy * 0.42),
      );
      this.triggerHandMallet(note, expression, now, energy);
    }

    if (rhythmHand) {
      const expression = getHandExpression(rhythmHand);
      const note = bassNoteForEnergy(
        clamp01(0.1 + expression.harmony * 0.36 + expression.bowPressure * 0.2 + energy * 0.28),
        now,
      );
      this.triggerHandBass(note, expression, now, energy);
    }
  }

  private triggerHandMallet(
    note: string,
    expression: HandExpression,
    now: number,
    energy: number,
  ): void {
    if (!this.instruments) {
      return;
    }

    const twoHandDamping = twoHandDampingFor(energy);
    const intervalMs = clamp(
      320 - expression.bowPressure * 92 - expression.shimmer * 70 + twoHandDamping * 170,
      155,
      520,
    );
    if (now - this.lastHandMalletMs < intervalMs) {
      return;
    }

    const cutoff = clamp(1_300 + expression.brightness * 2_600 + expression.shimmer * 900 + energy * 420, 900, 5_800);
    const volume = clamp(
      -16 + expression.bowPressure * 5 + expression.shimmer * 2 - expression.damping * 5 - twoHandDamping * 7,
      -28,
      -8,
    );
    this.instruments.handMalletFilter.frequency.rampTo(cutoff, 0.08);
    this.instruments.handMalletVolume.volume.rampTo(volume, 0.08);
    this.triggerHandMalletVoice(
      note,
      expression.pizzicato ? "32n" : "16n",
      clamp(0.24 + expression.bowPressure * 0.56 - twoHandDamping * 0.28, 0.14, 0.78),
    );

    const accentIntervalMs = twoHandDamping > 0 ? 360 : 180;
    if (expression.harmony > 0.72 && now - this.lastAccentMs > accentIntervalMs) {
      this.triggerHandMalletVoice(
        sparkleNoteForPosition(expression.harmony, 1, now, expression.spread),
        "32n",
        clamp(0.26 - twoHandDamping * 0.1, 0.14, 0.26),
      );
      this.lastAccentMs = now;
    }

    this.lastHandMalletMs = now;
  }

  private triggerHandBass(
    note: string,
    expression: HandExpression,
    now: number,
    energy: number,
  ): void {
    if (!this.instruments) {
      return;
    }

    const twoHandDamping = twoHandDampingFor(energy);
    const intervalMs = clamp(520 - expression.bowPressure * 120 + twoHandDamping * 150, 245, 700);
    if (now - this.lastHandBassMs < intervalMs) {
      return;
    }

    const cutoff = clamp(360 + expression.brightness * 680 + expression.bowPressure * 360 + energy * 180, 300, 1_450);
    const volume = clamp(
      -17 + expression.bowPressure * 5 + expression.spread * 2 - expression.damping * 4 - twoHandDamping * 5,
      -28,
      -9,
    );
    this.instruments.handBassFilter.frequency.rampTo(cutoff, 0.12);
    this.instruments.handBassVolume.volume.rampTo(volume, 0.1);
    this.triggerHandBassVoice(
      note,
      expression.pizzicato ? "32n" : "8n",
      clamp(0.22 + expression.bowPressure * 0.5 - twoHandDamping * 0.18, 0.14, 0.72),
    );
    this.lastHandBassMs = now;
  }

  private handleActiveBucketLayers(
    gesture: GestureFrame,
    leadHand: NormalizedHand | undefined,
    rhythmHand: NormalizedHand | undefined,
    now: number,
    width: number,
    energy: number,
  ): void {
    if (this.openedSounds.size === 0) {
      return;
    }

    this.openedSounds.forEach((sound) => {
      const model = getBandMember(sound);
      const previousPulseMs = this.lastLayerPulseBySound.get(sound) ?? 0;
      const intervalMs = clamp(
        model.activeLayer.intervalMs - energy * model.activeLayer.energyTightenMs,
        model.activeLayer.intervalMs * 0.48,
        model.activeLayer.intervalMs,
      );

      if (now - previousPulseMs < intervalMs) {
        return;
      }

      const hand =
        model.bandRole === "melody" || model.bandRole === "harmony-sparkle"
          ? leadHand ?? gesture.primaryHand
          : rhythmHand ?? gesture.primaryHand;

      if (!hand) {
        return;
      }

      switch (sound) {
        case "squiggles":
          this.triggerPluck(noteForPosition(hand.palm.x, width, sound, now, energy), "64n");
          break;
        case "rings":
          this.triggerBass(bassNoteForEnergy(Math.max(energy * 0.75, handSpeed(hand) / 140), now), "32n");
          break;
        case "triangles":
          this.triggerAccent(accentNoteForPosition(hand.palm.x, width, sound, now, energy), "64n");
          if (energy > 0.6) {
            this.triggerPluck(sparkleNoteForPosition(hand.palm.x, width, now, energy), "64n");
          }
          break;
        case "dots":
          if (this.activeSound === "dots" && energy > 0.68) {
            this.triggerNoise("64n");
          }
          if (energy > 0.62 || handSpeed(hand) > 46) {
            this.triggerPluck(noteForPosition(hand.palm.x, width, sound, now, energy), "64n");
          }
          break;
      }

      this.lastLayerPulseBySound.set(sound, now);
    });
  }

  private handlePinches(gesture: GestureFrame, now: number, width: number): void {
    const seenHands = new Set<string>();

    gesture.hands.forEach((hand) => {
      const key = hand.id;
      const wasPinching = this.lastPinchByHand.get(key) ?? false;
      seenHands.add(key);

      if (hand.isPinching && !wasPinching && now - this.lastPercussionMs > 55) {
        this.triggerPinchForHand(hand, handRoleFor(hand, width, gesture.source), width);
        this.lastPercussionMs = now;
      } else if (hand.isPinching && now - this.lastPercussionMs > 480) {
        this.lastPercussionMs = now;
      }

      this.lastPinchByHand.set(key, hand.isPinching);
    });

    for (const key of this.lastPinchByHand.keys()) {
      if (!seenHands.has(key)) {
        this.lastPinchByHand.delete(key);
      }
    }
  }

  private triggerPinchForHand(hand: NormalizedHand, role: HandRole, width: number): void {
    const time = Tone.now();
    const harmonyTime = this.lastHarmonyTimestampMs;

    if (role === "left") {
      this.triggerBass(bassNoteForEnergy(0.08, harmonyTime), "32n", time);
      this.triggerNoise("64n", time + 0.015);
      this.triggerPluck(
        noteForPosition(hand.palm.x, width, this.getRhythmSound(), harmonyTime),
        "64n",
        time + 0.04,
      );
      return;
    }

    if (role === "right") {
      this.triggerAccent(accentNoteForPosition(hand.palm.x, width, this.getLeadSound(), harmonyTime), "32n", time);
      this.triggerPluck(sparkleNoteForPosition(hand.palm.x, width, harmonyTime, 0.45), "64n", time + 0.045);
      return;
    }

    this.triggerNoise("64n", time);
    this.triggerBass(bassNoteForEnergy(0.42, harmonyTime), "32n", time + 0.015);
    this.triggerAccent(sparkleNoteForPosition(hand.palm.x, width, harmonyTime, 0.45), "64n", time + 0.045);
  }

  private getLeadHand(gesture: GestureFrame, width: number): NormalizedHand | undefined {
    if (gesture.source === "pointer") {
      return gesture.primaryHand;
    }

    return findHandByRole(gesture.hands, "right", width, gesture.source) ?? gesture.primaryHand;
  }

  private getRhythmHand(gesture: GestureFrame, width: number): NormalizedHand | undefined {
    if (gesture.source === "pointer") {
      return gesture.primaryHand;
    }

    return findHandByRole(gesture.hands, "left", width, gesture.source);
  }

  private getHandLeadSound(): BucketSound {
    if (this.openedSounds.has("triangles")) {
      return "triangles";
    }

    return "squiggles";
  }

  private getLeadSound(): BucketSound {
    if (this.activeSound === "squiggles" || this.activeSound === "triangles") {
      return this.activeSound;
    }

    if (this.openedSounds.has("triangles")) {
      return "triangles";
    }

    if (this.openedSounds.has("squiggles")) {
      return "squiggles";
    }

    return this.activeSound;
  }

  private getRhythmSound(): BucketSound {
    if (this.activeSound === "rings" || this.activeSound === "dots") {
      return this.activeSound;
    }

    if (this.openedSounds.has("dots")) {
      return "dots";
    }

    if (this.openedSounds.has("rings")) {
      return "rings";
    }

    return this.activeSound;
  }

  private handleTwoHandEnergy(energy: number, now: number, x: number, width: number): void {
    if (!this.instruments) {
      return;
    }

    const openedEnergy = energy > 0.62 && this.previousEnergy <= 0.62;
    const closedEnergy = energy < 0.16 && this.previousEnergy >= 0.28;

    if (openedEnergy && now - this.lastEnergyPulseMs > 260) {
      const time = Tone.now();
      this.triggerBass(bassNoteForEnergy(0.05, now), "8n", time, 0.34);
      this.triggerAccent(sparkleNoteForPosition(x, width, now, energy), "16n", time + 0.05, 0.28);
      this.lastEnergyPulseMs = now;
    } else if (closedEnergy && now - this.lastEnergyPulseMs > 260) {
      this.triggerBass(bassNoteForEnergy(0, now), "16n", Tone.now(), 0.28);
      this.lastEnergyPulseMs = now;
    } else if (energy > 0.3 && now - this.lastEnergyPulseMs > clamp(760 - energy * 180, 460, 760)) {
      this.triggerBass(bassNoteForEnergy(energy, now), "32n", Tone.now(), 0.24);
      if (energy > 0.82 && now - this.lastAccentMs > 420) {
        this.triggerAccent(accentNoteForPosition(x, width, "triangles", now, energy), "32n", Tone.now(), 0.24);
        this.lastAccentMs = now;
      }
      this.lastEnergyPulseMs = now;
    }

    this.previousEnergy = energy;
  }

  private updateContinuousParams(now: number, filterFrequency: number, volumeDb: number): void {
    if (!this.instruments || now - this.lastParamUpdateMs < 45) {
      return;
    }

    if (Math.abs(filterFrequency - this.lastFilterFrequency) > 55) {
      this.instruments.filter.frequency.rampTo(filterFrequency, 0.08);
      this.lastFilterFrequency = filterFrequency;
    }

    if (Math.abs(volumeDb - this.lastVolumeDb) > 0.35) {
      this.instruments.output.volume.rampTo(volumeDb, 0.12);
      this.lastVolumeDb = volumeDb;
    }

    this.lastParamUpdateMs = now;
  }

  private triggerSynth(note: string, duration: Tone.Unit.Time, time = Tone.now()): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.synth.triggerAttackRelease(note, duration, this.safeStartTime("synth", time));
    } catch {
      this.instruments.synth.triggerRelease();
    }
  }

  private triggerAccent(note: string, duration: Tone.Unit.Time, time = Tone.now(), velocity = 1): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.accent.triggerAttackRelease(note, duration, this.safeStartTime("accent", time), velocity);
    } catch {
      this.instruments.accent.releaseAll();
    }
  }

  private triggerPluck(note: string, duration: Tone.Unit.Time, time = Tone.now()): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.pluck.triggerAttackRelease(note, duration, this.safeStartTime("pluck", time));
    } catch {
      this.instruments.pluck.releaseAll();
    }
  }

  private triggerBass(note: string, duration: Tone.Unit.Time, time = Tone.now(), velocity = 1): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.bass.triggerAttackRelease(note, duration, this.safeStartTime("bass", time), velocity);
    } catch {
      this.instruments.bass.triggerRelease();
    }
  }

  private triggerHandMalletVoice(note: string, duration: Tone.Unit.Time, velocity: number, time = Tone.now()): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.handMallet.triggerAttackRelease(
        note,
        duration,
        this.safeStartTime("handMallet", time),
        velocity,
      );
    } catch {
      this.instruments.handMallet.releaseAll();
    }
  }

  private triggerHandBassVoice(note: string, duration: Tone.Unit.Time, velocity: number, time = Tone.now()): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.handBass.triggerAttackRelease(
        note,
        duration,
        this.safeStartTime("handBass", time),
        velocity,
      );
    } catch {
      this.instruments.handBass.triggerRelease();
    }
  }

  private triggerNoise(duration: Tone.Unit.Time, time = Tone.now()): void {
    if (!this.instruments) {
      return;
    }

    try {
      this.instruments.noise.triggerAttackRelease(duration, this.safeStartTime("noise", time));
    } catch {
      this.instruments.noise.triggerRelease();
    }
  }

  private safeStartTime(voice: string, requestedTime: number): number {
    const now = Tone.now();
    const previousTime = this.lastStartTimeByVoice.get(voice) ?? 0;
    const safeTime = Math.max(requestedTime, now + 0.004, previousTime + 0.01);
    this.lastStartTimeByVoice.set(voice, safeTime);
    return safeTime;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function twoHandDampingFor(energy: number): number {
  return energy > 0.08 ? energy : 0;
}

function handSpeed(hand: NormalizedHand): number {
  return Math.hypot(hand.velocity.x, hand.velocity.y);
}

function findHandByRole(
  hands: NormalizedHand[],
  role: "left" | "right",
  width: number,
  source: GestureFrame["source"],
): NormalizedHand | undefined {
  return hands.find((hand) => handRoleFor(hand, width, source) === role);
}

function handRoleFor(hand: NormalizedHand, width: number, source: GestureFrame["source"]): HandRole {
  if (source === "pointer" || hand.id === "pointer") {
    return "pointer";
  }

  const id = hand.id.toLowerCase();
  if (id.includes("left")) {
    return "left";
  }

  if (id.includes("right")) {
    return "right";
  }

  return hand.palm.x < width / 2 ? "left" : "right";
}
