export interface Note {
  name: string;
  octave: number;
  frequency: number;
  midiNumber: number;
}

export interface NueviFingering {
  note: Note;
  octavePosition: number; // -3 to +3, thumb position between rollers
  valves: {
    k1: boolean; // First valve (-2 semitones)
    k2: boolean; // Second valve (-1 semitone)
    k3: boolean; // Third valve (-3 semitones)
    k4: boolean; // Fourth valve (-5 semitones)
  };
  trillKeys: {
    k5: boolean; // First trill (+2 semitones)
    k6: boolean; // Second trill (+1 semitone)
    k7: boolean; // Third trill (+4 semitones, configurable to +3)
  };
  specialKeys: {
    special: boolean; // Special key for advanced functions
    mod: boolean; // MOD key for poly modes
  };
}

// Legacy interface for backward compatibility
export interface Fingering {
  note: Note;
  leftThumb: boolean;
  leftIndex: boolean;
  leftMiddle: boolean;
  leftRing: boolean;
  rightIndex: boolean;
  rightMiddle: boolean;
  rightRing: boolean;
  rightPinky: boolean;
}

export interface Scale {
  name: string;
  notes: Note[];
  fingerings: Fingering[];
}

export interface NueviScale {
  name: string;
  notes: Note[];
  fingerings: NueviFingering[];
}

export interface MidiMessage {
  command: number;
  note: number;
  velocity: number;
  timestamp: number;
}

export interface BreathData {
  pressure: number;
  timestamp: number;
}

export interface RhythmPattern {
  id: string;
  name: string;
  beats: boolean[];
  tempo: number;
}

export interface NueviControllers {
  breath: number; // CC#2 (0-127)
  bite: number; // CC#5 for vibrato/portamento
  lip: number; // CC#4 extra controller
  pitchBend: number; // Pitch bend wheel (-8192 to +8191)
  vibrato: number; // CC#65 vibrato depth
}

export interface NueviSettings {
  breathThr: number; // Breath threshold (0-127)
  breathMax: number; // Maximum breath signal (0-127)
  touchThr: number; // Key touch sensitivity (0-127)
  vibratoSquelch: number; // Pitch bend chatter elimination (0-127)
}