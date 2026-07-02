import * as Tone from "tone";

export type InstrumentSet = {
  output: Tone.Volume;
  filter: Tone.Filter;
  synth: Tone.Synth;
  accent: Tone.PolySynth<Tone.Synth>;
  pluck: Tone.PolySynth<Tone.Synth>;
  bass: Tone.MembraneSynth;
  noise: Tone.NoiseSynth;
  noiseVolume: Tone.Volume;
  handMallet: Tone.PolySynth<Tone.Synth>;
  handBass: Tone.Synth;
  handMalletFilter: Tone.Filter;
  handBassFilter: Tone.Filter;
  handMalletVolume: Tone.Volume;
  handBassVolume: Tone.Volume;
};

export function createInstruments(): InstrumentSet {
  const output = new Tone.Volume(-11).toDestination();
  const echo = new Tone.FeedbackDelay("8n", 0.16).connect(output);
  echo.wet.value = 0.16;

  const filter = new Tone.Filter({
    frequency: 900,
    type: "lowpass",
    rolloff: -12,
  });
  filter.connect(output);
  filter.connect(echo);

  const synth = new Tone.Synth({
    oscillator: { type: "triangle8" },
    envelope: {
      attack: 0.015,
      decay: 0.12,
      sustain: 0.24,
      release: 0.28,
    },
  }).connect(filter);
  const accent = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "square4" },
    envelope: {
      attack: 0.006,
      decay: 0.07,
      sustain: 0.08,
      release: 0.12,
    },
  }).connect(filter);
  accent.volume.value = -8;
  const pluck = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: {
      attack: 0.002,
      decay: 0.045,
      sustain: 0.02,
      release: 0.08,
    },
  }).connect(filter);
  pluck.volume.value = -9;
  const bass = new Tone.MembraneSynth({
    pitchDecay: 0.02,
    octaves: 4,
    envelope: {
      attack: 0.004,
      decay: 0.18,
      sustain: 0.02,
      release: 0.18,
    },
  }).connect(output);
  const noiseVolume = new Tone.Volume(-12).connect(output);
  const noise = new Tone.NoiseSynth({
    noise: { type: "pink" },
    envelope: {
      attack: 0.002,
      decay: 0.08,
      sustain: 0,
      release: 0.06,
    },
  }).connect(noiseVolume);

  const handMalletVolume = new Tone.Volume(-9);
  const handMalletEchoSend = new Tone.Volume(-18).connect(echo);
  handMalletVolume.connect(output);
  handMalletVolume.connect(handMalletEchoSend);
  const handMalletFilter = new Tone.Filter({
    frequency: 2_400,
    type: "lowpass",
    rolloff: -12,
  }).connect(handMalletVolume);
  const handMallet = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: {
      attack: 0.004,
      decay: 0.24,
      sustain: 0.02,
      release: 0.16,
    },
  }).connect(handMalletFilter);

  const handBassVolume = new Tone.Volume(-10);
  handBassVolume.connect(output);
  const handBassFilter = new Tone.Filter({
    frequency: 760,
    type: "lowpass",
    rolloff: -12,
  }).connect(handBassVolume);
  const handBass = new Tone.Synth({
    oscillator: { type: "triangle4" },
    envelope: {
      attack: 0.015,
      decay: 0.2,
      sustain: 0.08,
      release: 0.22,
    },
  }).connect(handBassFilter);

  return {
    output,
    filter,
    synth,
    accent,
    pluck,
    bass,
    noise,
    noiseVolume,
    handMallet,
    handBass,
    handMalletFilter,
    handBassFilter,
    handMalletVolume,
    handBassVolume,
  };
}
