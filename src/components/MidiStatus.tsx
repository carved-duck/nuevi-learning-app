"use client";

import { useState, useEffect } from "react";
import { midiManager, MidiDevice, MidiNote, NueviSensorData, MidiPitchBend } from "@/lib/midi";

export default function MidiStatus() {
  const [isSupported, setIsSupported] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [inputDevices, setInputDevices] = useState<MidiDevice[]>([]);
  const [lastNote, setLastNote] = useState<MidiNote | null>(null);
  const [lastPitchBend, setLastPitchBend] = useState<MidiPitchBend | null>(null);
  const [nueviSensors, setNueviSensors] = useState<NueviSensorData>({
    breath: 0,
    bite: 0,
    lip: 0,
    vibrato: 0,
    pitchBend: 0,
    timestamp: 0,
  });

  useEffect(() => {
    setIsSupported(midiManager.isSupported());
    
    const checkConnection = () => {
      setIsConnected(midiManager.isConnected());
      setInputDevices(midiManager.getInputDevices());
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 1000);

    const removeNoteHandler = midiManager.addNoteHandler((note) => {
      setLastNote(note);
    });

    const removePitchBendHandler = midiManager.addPitchBendHandler((pitchBend) => {
      setLastPitchBend(pitchBend);
    });

    const removeNueviSensorHandler = midiManager.addNueviSensorHandler((sensors) => {
      setNueviSensors(sensors);
    });

    return () => {
      clearInterval(interval);
      removeNoteHandler();
      removePitchBendHandler();
      removeNueviSensorHandler();
    };
  }, []);

  if (!isSupported) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.966-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span className="text-red-700 font-medium">Web MIDI not supported</span>
        </div>
        <p className="text-red-600 text-sm mt-1">
          Your browser doesn&apos;t support Web MIDI API. Try Chrome, Edge, or Opera.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">MIDI Status</h3>
        <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Connection:</span>
          <span className={`text-sm font-medium ${isConnected ? "text-green-600" : "text-red-600"}`}>
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Input Devices:</span>
          <span className="text-sm font-medium text-gray-800">
            {inputDevices.length}
          </span>
        </div>

        {inputDevices.length > 0 && (
          <div className="border-t pt-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Connected Devices:</h4>
            <div className="space-y-1">
              {inputDevices.map((device) => (
                <div key={device.id} className="text-xs text-gray-600">
                  {device.name} ({device.manufacturer})
                </div>
              ))}
            </div>
          </div>
        )}

        {lastNote && (
          <div className="border-t pt-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Last Note:</h4>
            <div className="text-xs text-gray-600">
              {midiManager.midiNoteToNoteName(lastNote.note)} 
              (vel: {lastNote.velocity})
            </div>
          </div>
        )}

        <div className="border-t pt-3 space-y-2">
          <h4 className="text-sm font-medium text-gray-700 mb-2">NuEVI Sensors:</h4>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Breath (CC#2):</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.breath / 127) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 w-8">{nueviSensors.breath}</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Bite (CC#5):</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.bite / 127) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 w-8">{nueviSensors.bite}</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Lip (CC#4):</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.lip / 127) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 w-8">{nueviSensors.lip}</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Vibrato (CC#65):</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-orange-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.vibrato / 127) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 w-8">{nueviSensors.vibrato}</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Pitch Bend:</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden relative">
                <div className="absolute left-1/2 w-px h-full bg-gray-400"></div>
                <div 
                  className="h-full bg-red-500 transition-all duration-150 absolute"
                  style={{ 
                    width: `${Math.abs(nueviSensors.pitchBend / 8192) * 50}%`,
                    left: nueviSensors.pitchBend >= 0 ? '50%' : `${50 - Math.abs(nueviSensors.pitchBend / 8192) * 50}%`
                  }}
                />
              </div>
              <span className="text-xs text-gray-600 w-12">{nueviSensors.pitchBend}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}