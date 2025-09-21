export interface MidiDevice {
  id: string;
  name: string;
  manufacturer: string;
  state: "connected" | "disconnected";
  type: "input" | "output";
}

export interface MidiNote {
  note: number;
  velocity: number;
  channel: number;
  timestamp: number;
}

export interface MidiControlChange {
  controller: number;
  value: number;
  channel: number;
  timestamp: number;
}

export interface MidiPitchBend {
  value: number; // -8192 to +8191
  channel: number;
  timestamp: number;
}

export interface NueviSensorData {
  breath: number; // CC#2 (0-127)
  bite: number; // CC#5 for vibrato/portamento (0-127)
  lip: number; // CC#4 extra controller (0-127)
  vibrato: number; // CC#65 vibrato depth (0-127)
  pitchBend: number; // Pitch bend wheel (-8192 to +8191)
  timestamp: number;
}

export type MidiMessageHandler = (data: Uint8Array, timestamp: number) => void;
export type MidiNoteHandler = (note: MidiNote) => void;
export type MidiControlHandler = (cc: MidiControlChange) => void;
export type MidiPitchBendHandler = (pitchBend: MidiPitchBend) => void;
export type NueviSensorHandler = (sensors: NueviSensorData) => void;

export class MidiManager {
  private midiAccess: WebMidi.MIDIAccess | null = null;
  private inputDevices: Map<string, WebMidi.MIDIInput> = new Map();
  private outputDevices: Map<string, WebMidi.MIDIOutput> = new Map();
  private messageHandlers: Set<MidiMessageHandler> = new Set();
  private noteHandlers: Set<MidiNoteHandler> = new Set();
  private controlHandlers: Set<MidiControlHandler> = new Set();
  private pitchBendHandlers: Set<MidiPitchBendHandler> = new Set();
  private nueviSensorHandlers: Set<NueviSensorHandler> = new Set();
  
  // Track current NuEVI sensor values
  private currentSensors: NueviSensorData = {
    breath: 0,
    bite: 0,
    lip: 0,
    vibrato: 0,
    pitchBend: 0,
    timestamp: 0,
  };

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private async init() {
    try {
      if (!navigator.requestMIDIAccess) {
        throw new Error("Web MIDI API not supported in this browser");
      }
      
      this.midiAccess = await navigator.requestMIDIAccess();
      this.midiAccess.onstatechange = this.handleStateChange.bind(this);
      this.updateDevices();
    } catch (error) {
      console.error("Failed to initialize MIDI:", error);
    }
  }

  private handleStateChange(_event: WebMidi.MIDIConnectionEvent) {
    this.updateDevices();
  }

  private updateDevices() {
    if (!this.midiAccess) return;

    this.inputDevices.clear();
    this.outputDevices.clear();

    for (const input of this.midiAccess.inputs.values()) {
      this.inputDevices.set(input.id, input);
      input.onmidimessage = this.handleMidiMessage.bind(this);
    }

    for (const output of this.midiAccess.outputs.values()) {
      this.outputDevices.set(output.id, output);
    }
  }

  private handleMidiMessage(event: WebMidi.MIDIMessageEvent) {
    const [status, data1, data2] = event.data;
    const timestamp = event.timeStamp;

    this.messageHandlers.forEach(handler => {
      handler(event.data, timestamp);
    });

    const messageType = status & 0xf0;
    const channel = status & 0x0f;

    switch (messageType) {
      case 0x90: // Note On
        if (data2 > 0) {
          const note: MidiNote = {
            note: data1,
            velocity: data2,
            channel,
            timestamp,
          };
          this.noteHandlers.forEach(handler => handler(note));
        }
        break;

      case 0x80: // Note Off
        const noteOff: MidiNote = {
          note: data1,
          velocity: 0,
          channel,
          timestamp,
        };
        this.noteHandlers.forEach(handler => handler(noteOff));
        break;

      case 0xb0: // Control Change
        const cc: MidiControlChange = {
          controller: data1,
          value: data2,
          channel,
          timestamp,
        };
        this.controlHandlers.forEach(handler => handler(cc));
        
        // Update NuEVI sensor tracking
        this.updateNueviSensor(data1, data2, timestamp);
        break;

      case 0xe0: // Pitch Bend
        const pitchBendValue = (data2 << 7) | data1; // Combine MSB and LSB
        const pitchBend: MidiPitchBend = {
          value: pitchBendValue - 8192, // Convert to -8192 to +8191 range
          channel,
          timestamp,
        };
        this.pitchBendHandlers.forEach(handler => handler(pitchBend));
        
        // Update NuEVI pitch bend tracking
        this.currentSensors.pitchBend = pitchBend.value;
        this.currentSensors.timestamp = timestamp;
        this.nueviSensorHandlers.forEach(handler => handler({ ...this.currentSensors }));
        break;
    }
  }

  private updateNueviSensor(controller: number, value: number, timestamp: number) {
    let updated = false;
    
    switch (controller) {
      case 2: // Breath Controller (factory default)
        this.currentSensors.breath = value;
        updated = true;
        break;
      case 4: // Lip sensor (default)
        this.currentSensors.lip = value;
        updated = true;
        break;
      case 5: // Bite sensor for vibrato/portamento
        this.currentSensors.bite = value;
        updated = true;
        break;
      case 65: // Vibrato depth
        this.currentSensors.vibrato = value;
        updated = true;
        break;
    }
    
    if (updated) {
      this.currentSensors.timestamp = timestamp;
      this.nueviSensorHandlers.forEach(handler => handler({ ...this.currentSensors }));
    }
  }

  getInputDevices(): MidiDevice[] {
    const devices: MidiDevice[] = [];
    for (const input of this.inputDevices.values()) {
      devices.push({
        id: input.id,
        name: input.name || "Unknown Device",
        manufacturer: input.manufacturer || "Unknown",
        state: input.state,
        type: "input",
      });
    }
    return devices;
  }

  getOutputDevices(): MidiDevice[] {
    const devices: MidiDevice[] = [];
    for (const output of this.outputDevices.values()) {
      devices.push({
        id: output.id,
        name: output.name || "Unknown Device",
        manufacturer: output.manufacturer || "Unknown",
        state: output.state,
        type: "output",
      });
    }
    return devices;
  }

  addMessageHandler(handler: MidiMessageHandler): () => void {
    this.messageHandlers.add(handler);
    return () => this.messageHandlers.delete(handler);
  }

  addNoteHandler(handler: MidiNoteHandler): () => void {
    this.noteHandlers.add(handler);
    return () => this.noteHandlers.delete(handler);
  }

  addControlHandler(handler: MidiControlHandler): () => void {
    this.controlHandlers.add(handler);
    return () => this.controlHandlers.delete(handler);
  }

  addPitchBendHandler(handler: MidiPitchBendHandler): () => void {
    this.pitchBendHandlers.add(handler);
    return () => this.pitchBendHandlers.delete(handler);
  }

  addNueviSensorHandler(handler: NueviSensorHandler): () => void {
    this.nueviSensorHandlers.add(handler);
    return () => this.nueviSensorHandlers.delete(handler);
  }

  sendNoteOn(note: number, velocity: number, channel: number = 0, deviceId?: string) {
    const message = [0x90 | channel, note, velocity];
    this.sendMessage(message, deviceId);
  }

  sendNoteOff(note: number, channel: number = 0, deviceId?: string) {
    const message = [0x80 | channel, note, 0];
    this.sendMessage(message, deviceId);
  }

  sendControlChange(controller: number, value: number, channel: number = 0, deviceId?: string) {
    const message = [0xb0 | channel, controller, value];
    this.sendMessage(message, deviceId);
  }

  private sendMessage(data: number[], deviceId?: string) {
    if (deviceId) {
      const device = this.outputDevices.get(deviceId);
      if (device && device.state === "connected") {
        device.send(data);
      }
    } else {
      for (const device of this.outputDevices.values()) {
        if (device.state === "connected") {
          device.send(data);
        }
      }
    }
  }

  isSupported(): boolean {
    return typeof window !== "undefined" && !!navigator.requestMIDIAccess;
  }

  isConnected(): boolean {
    return !!this.midiAccess;
  }

  getNueviBreathController(): number {
    return 2;
  }

  getNueviModWheelController(): number {
    return 1;
  }

  getNueviBiteController(): number {
    return 5;
  }

  getNueviLipController(): number {
    return 4;
  }

  getNueviVibratoController(): number {
    return 65;
  }

  getCurrentSensors(): NueviSensorData {
    return { ...this.currentSensors };
  }

  sendPitchBend(value: number, channel: number = 0, deviceId?: string) {
    // Convert from -8192 to +8191 range to 14-bit value
    const pitchBendValue = Math.max(0, Math.min(16383, value + 8192));
    const lsb = pitchBendValue & 0x7f;
    const msb = (pitchBendValue >> 7) & 0x7f;
    const message = [0xe0 | channel, lsb, msb];
    this.sendMessage(message, deviceId);
  }

  midiNoteToNoteName(midiNote: number): string {
    const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const octave = Math.floor(midiNote / 12) - 1;
    const noteName = noteNames[midiNote % 12];
    return `${noteName}${octave}`;
  }

  midiNoteToFrequency(midiNote: number): number {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }
}

export const midiManager = new MidiManager();