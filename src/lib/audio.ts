export interface AudioNote {
  frequency: number;
  velocity: number;
  duration?: number;
}

export class NueviAudioEngine {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: Map<number, { oscillator: OscillatorNode; gain: GainNode }> = new Map();
  private isInitialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private async init() {
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      
      // Create master gain node
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      this.masterGain.connect(this.audioContext.destination);
      
      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize audio:", error);
    }
  }

  async ensureAudioContext() {
    if (!this.audioContext || this.audioContext.state === "suspended") {
      if (this.audioContext) {
        await this.audioContext.resume();
      } else {
        await this.init();
      }
    }
  }

  // Play a note with breath-controlled volume and vibrato
  async playNote(
    midiNote: number, 
    velocity: number = 80, 
    breathPressure: number = 100,
    vibrato: number = 0,
    pitchBend: number = 0
  ): Promise<void> {
    if (!this.isInitialized || !this.audioContext || !this.masterGain) {
      await this.ensureAudioContext();
      if (!this.audioContext || !this.masterGain) return;
    }

    // Stop existing note if playing
    this.stopNote(midiNote);

    const frequency = this.midiNoteToFrequency(midiNote);
    const bendedFrequency = frequency * Math.pow(2, pitchBend / 8192 * 2); // ±2 semitones

    // Create oscillator
    const oscillator = this.audioContext.createOscillator();
    oscillator.type = "sawtooth"; // EVI-like timbre
    oscillator.frequency.setValueAtTime(bendedFrequency, this.audioContext.currentTime);

    // Create gain node for this note
    const gainNode = this.audioContext.createGain();
    const noteVolume = (velocity / 127) * (breathPressure / 127) * 0.5;
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(noteVolume, this.audioContext.currentTime + 0.01);

    // Add vibrato if present
    if (vibrato > 0) {
      const vibratoLFO = this.audioContext.createOscillator();
      const vibratoGain = this.audioContext.createGain();
      
      vibratoLFO.type = "sine";
      vibratoLFO.frequency.setValueAtTime(5, this.audioContext.currentTime); // 5Hz vibrato
      vibratoGain.gain.setValueAtTime(vibrato / 127 * 20, this.audioContext.currentTime); // Up to 20 cents
      
      vibratoLFO.connect(vibratoGain);
      vibratoGain.connect(oscillator.frequency);
      vibratoLFO.start();
    }

    // Connect and start
    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);
    oscillator.start();

    // Store references
    this.oscillators.set(midiNote, { oscillator, gain: gainNode });
  }

  stopNote(midiNote: number): void {
    const noteData = this.oscillators.get(midiNote);
    if (noteData && this.audioContext) {
      // Fade out quickly
      noteData.gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.05);
      
      // Stop and cleanup
      setTimeout(() => {
        try {
          noteData.oscillator.stop();
          noteData.oscillator.disconnect();
          noteData.gain.disconnect();
          this.oscillators.delete(midiNote);
        } catch (_error) {
          // Ignore errors from already stopped oscillators
        }
      }, 60);
    }
  }

  // Update existing note with breath and pitch bend
  updateNote(
    midiNote: number, 
    breathPressure: number, 
    pitchBend: number = 0,
    _vibrato: number = 0
  ): void {
    const noteData = this.oscillators.get(midiNote);
    if (noteData && this.audioContext) {
      // Update volume based on breath pressure
      const newVolume = (breathPressure / 127) * 0.5;
      noteData.gain.gain.linearRampToValueAtTime(newVolume, this.audioContext.currentTime + 0.01);

      // Update pitch bend
      const baseFrequency = this.midiNoteToFrequency(midiNote);
      const bendedFrequency = baseFrequency * Math.pow(2, pitchBend / 8192 * 2);
      noteData.oscillator.frequency.linearRampToValueAtTime(bendedFrequency, this.audioContext.currentTime + 0.01);
    }
  }

  // Play a short beep for UI feedback
  async playBeep(frequency: number = 800, duration: number = 100): Promise<void> {
    if (!this.audioContext || !this.masterGain) {
      await this.ensureAudioContext();
      if (!this.audioContext || !this.masterGain) return;
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration / 1000);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration / 1000);
  }

  // Play success sound
  async playSuccess(): Promise<void> {
    await this.playBeep(800, 100);
    setTimeout(() => this.playBeep(1000, 100), 120);
    setTimeout(() => this.playBeep(1200, 150), 240);
  }

  // Play error sound
  async playError(): Promise<void> {
    await this.playBeep(300, 200);
    setTimeout(() => this.playBeep(250, 200), 220);
  }

  // Stop all playing notes
  stopAllNotes(): void {
    for (const [midiNote] of this.oscillators) {
      this.stopNote(midiNote);
    }
  }

  // Set master volume
  setMasterVolume(volume: number): void {
    if (this.masterGain && this.audioContext) {
      this.masterGain.gain.linearRampToValueAtTime(
        Math.max(0, Math.min(1, volume)), 
        this.audioContext.currentTime + 0.1
      );
    }
  }

  // Convert MIDI note to frequency
  private midiNoteToFrequency(midiNote: number): number {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }

  // Check if audio is supported
  isSupported(): boolean {
    return typeof window !== "undefined" && !!(window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
  }

  // Get current audio state
  getState(): string {
    if (!this.audioContext) return "inactive";
    return this.audioContext.state;
  }
}

// Global instance
export const audioEngine = new NueviAudioEngine();