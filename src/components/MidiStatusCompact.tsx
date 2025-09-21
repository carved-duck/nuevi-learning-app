"use client";

import { useState, useEffect } from "react";
import { midiManager, MidiNote, NueviSensorData } from "@/lib/midi";

export default function MidiStatusCompact() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastNote, setLastNote] = useState<MidiNote | null>(null);
  const [nueviSensors, setNueviSensors] = useState<NueviSensorData>({
    breath: 0,
    bite: 0,
    lip: 0,
    vibrato: 0,
    pitchBend: 0,
    timestamp: 0,
  });

  useEffect(() => {
    const checkConnection = () => {
      setIsConnected(midiManager.isConnected());
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 1000);

    const removeNoteHandler = midiManager.addNoteHandler((note) => {
      setLastNote(note);
    });

    const removeNueviSensorHandler = midiManager.addNueviSensorHandler((sensors) => {
      setNueviSensors(sensors);
    });

    return () => {
      clearInterval(interval);
      removeNoteHandler();
      removeNueviSensorHandler();
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-3 max-w-xs z-50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">NuEVI Status</span>
        <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
      </div>
      
      {!isConnected ? (
        <p className="text-xs text-gray-500">No MIDI connection</p>
      ) : (
        <div className="space-y-2">
          {lastNote && (
            <div className="text-xs">
              <span className="text-gray-600">Note: </span>
              <span className="font-medium text-blue-600">
                {midiManager.midiNoteToNoteName(lastNote.note)}
              </span>
              <span className="text-gray-500 ml-1">vel:{lastNote.velocity}</span>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-1 text-xs">
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">Breath:</span>
              <div className="flex-1 h-1 bg-gray-200 rounded overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.breath / 127) * 100}%` }}
                />
              </div>
              <span className="text-gray-500 w-6">{nueviSensors.breath}</span>
            </div>
            
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">Bite:</span>
              <div className="flex-1 h-1 bg-gray-200 rounded overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.bite / 127) * 100}%` }}
                />
              </div>
              <span className="text-gray-500 w-6">{nueviSensors.bite}</span>
            </div>
            
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">Lip:</span>
              <div className="flex-1 h-1 bg-gray-200 rounded overflow-hidden">
                <div 
                  className="h-full bg-purple-500 transition-all duration-150"
                  style={{ width: `${(nueviSensors.lip / 127) * 100}%` }}
                />
              </div>
              <span className="text-gray-500 w-6">{nueviSensors.lip}</span>
            </div>
            
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">PB:</span>
              <div className="flex-1 h-1 bg-gray-200 rounded overflow-hidden relative">
                <div className="absolute left-1/2 w-px h-full bg-gray-400"></div>
                <div 
                  className="h-full bg-red-500 transition-all duration-150 absolute"
                  style={{ 
                    width: `${Math.abs(nueviSensors.pitchBend / 8192) * 50}%`,
                    left: nueviSensors.pitchBend >= 0 ? '50%' : `${50 - Math.abs(nueviSensors.pitchBend / 8192) * 50}%`
                  }}
                />
              </div>
              <span className="text-gray-500 w-8 text-xs">{nueviSensors.pitchBend}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}