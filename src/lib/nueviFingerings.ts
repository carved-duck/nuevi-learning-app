import { Note, NueviFingering } from "@/types/nuevi";

// Create notes for different octaves
const createNote = (name: string, octave: number): Note => {
  const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const noteIndex = noteNames.indexOf(name);
  const midiNumber = (octave + 1) * 12 + noteIndex;
  const frequency = 440 * Math.pow(2, (midiNumber - 69) / 12);
  
  return {
    name,
    octave,
    frequency: Math.round(frequency * 100) / 100,
    midiNumber,
  };
};

// NuEVI fingering patterns based on trumpet system (starting from C#4)
export const nueviFingeringPatterns: NueviFingering[] = [
  // C# (no valves pressed)
  {
    note: createNote("C#", 4),
    octavePosition: 0,
    valves: { k1: false, k2: false, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // D (K2 only - second valve, -1 semitone)
  {
    note: createNote("D", 4),
    octavePosition: 0,
    valves: { k1: false, k2: true, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // D# (K1 + K3 - first + third valve, -2 + -3 semitones)
  {
    note: createNote("D#", 4),
    octavePosition: 0,
    valves: { k1: true, k2: false, k3: true, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // E (K1 + K2 - first + second valve, -2 + -1 semitones)
  {
    note: createNote("E", 4),
    octavePosition: 0,
    valves: { k1: true, k2: true, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // F (K2 + K3 - second + third valve, -1 + -3 semitones)
  {
    note: createNote("F", 4),
    octavePosition: 0,
    valves: { k1: false, k2: true, k3: true, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // F# (K1 + K2 + K3 - all three valves, -2 + -1 + -3 semitones)
  {
    note: createNote("F#", 4),
    octavePosition: 0,
    valves: { k1: true, k2: true, k3: true, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // G (open - no valves)
  {
    note: createNote("G", 4),
    octavePosition: 0,
    valves: { k1: false, k2: false, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // G# (K2 + K3 - second + third valve)
  {
    note: createNote("G#", 4),
    octavePosition: 0,
    valves: { k1: false, k2: true, k3: true, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // A (K1 + K2 - first + second valve)
  {
    note: createNote("A", 4),
    octavePosition: 0,
    valves: { k1: true, k2: true, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // A# (K1 only - first valve, -2 semitones)
  {
    note: createNote("A#", 4),
    octavePosition: 0,
    valves: { k1: true, k2: false, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // B (K2 only - second valve)
  {
    note: createNote("B", 4),
    octavePosition: 0,
    valves: { k1: false, k2: true, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
  
  // C (open - no valves)
  {
    note: createNote("C", 5),
    octavePosition: 0,
    valves: { k1: false, k2: false, k3: false, k4: false },
    trillKeys: { k5: false, k6: false, k7: false },
    specialKeys: { special: false, mod: false },
  },
];

// Helper function to get fingering for a specific note
export const getFingeringForNote = (noteName: string, octave: number): NueviFingering | undefined => {
  return nueviFingeringPatterns.find(
    (fingering) => fingering.note.name === noteName && fingering.note.octave === octave
  );
};

// Helper function to get valve combination description
export const getValveDescription = (fingering: NueviFingering): string => {
  const activeValves = [];
  if (fingering.valves.k1) activeValves.push("1");
  if (fingering.valves.k2) activeValves.push("2");
  if (fingering.valves.k3) activeValves.push("3");
  if (fingering.valves.k4) activeValves.push("4");
  
  if (activeValves.length === 0) return "Open";
  return `Valves: ${activeValves.join(" + ")}`;
};

// Helper function to get trill key description
export const getTrillDescription = (fingering: NueviFingering): string => {
  const activeTrillKeys = [];
  if (fingering.trillKeys.k5) activeTrillKeys.push("T1 (+2)");
  if (fingering.trillKeys.k6) activeTrillKeys.push("T2 (+1)");
  if (fingering.trillKeys.k7) activeTrillKeys.push("T3 (+4)");
  
  if (activeTrillKeys.length === 0) return "";
  return `Trills: ${activeTrillKeys.join(", ")}`;
};

// NuEVI scale patterns using correct EVI fingerings
export const nueviScales = {
  cMajor: {
    name: "C Major (EVI Fingerings)",
    notes: [
      createNote("C", 4),
      createNote("D", 4),
      createNote("E", 4),
      createNote("F", 4),
      createNote("G", 4),
      createNote("A", 4),
      createNote("B", 4),
      createNote("C", 5),
    ],
    fingerings: [
      getFingeringForNote("C", 4)!,
      getFingeringForNote("D", 4)!,
      getFingeringForNote("E", 4)!,
      getFingeringForNote("F", 4)!,
      getFingeringForNote("G", 4)!,
      getFingeringForNote("A", 4)!,
      getFingeringForNote("B", 4)!,
      getFingeringForNote("C", 5)!,
    ],
  },
};