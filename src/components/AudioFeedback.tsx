"use client";

import { useState, useEffect } from "react";
import { midiManager, MidiNote, NueviSensorData } from "@/lib/midi";
import { audioEngine } from "@/lib/audio";

interface AudioFeedbackProps {
  enabled?: boolean;
  volume?: number;
}

export default function AudioFeedback({ enabled = true, volume = 0.3 }: AudioFeedbackProps) {
  const [isAudioSupported, setIsAudioSupported] = useState(false);
  const [audioState, setAudioState] = useState("inactive");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNotes, setCurrentNotes] = useState<Set<number>>(new Set());

  useEffect(() => {
    setIsAudioSupported(audioEngine.isSupported());
    
    const updateAudioState = () => {
      setAudioState(audioEngine.getState());
    };
    
    updateAudioState();
    const interval = setInterval(updateAudioState, 1000);

    // Set master volume
    audioEngine.setMasterVolume(volume);

    return () => clearInterval(interval);
  }, [volume]);

  useEffect(() => {
    if (!enabled) return;

    const removeNoteHandler = midiManager.addNoteHandler((note: MidiNote) => {
      if (note.velocity > 0) {
        // Note on
        audioEngine.playNote(note.note, note.velocity);
        setCurrentNotes(prev => new Set(prev).add(note.note));
        setIsPlaying(true);
      } else {
        // Note off
        audioEngine.stopNote(note.note);
        setCurrentNotes(prev => {
          const newSet = new Set(prev);
          newSet.delete(note.note);
          if (newSet.size === 0) setIsPlaying(false);
          return newSet;
        });
      }
    });

    const removeSensorHandler = midiManager.addNueviSensorHandler((sensors: NueviSensorData) => {
      // Update all playing notes with sensor data
      for (const midiNote of currentNotes) {
        audioEngine.updateNote(
          midiNote,
          sensors.breath,
          sensors.pitchBend,
          sensors.vibrato
        );
      }
    });

    return () => {
      removeNoteHandler();
      removeSensorHandler();
      audioEngine.stopAllNotes();
    };
  }, [enabled, currentNotes]);

  const handleEnableAudio = async () => {
    try {
      await audioEngine.ensureAudioContext();
      await audioEngine.playBeep(); // Test beep
    } catch (error) {
      console.error("Failed to enable audio:", error);
    }
  };

  if (!isAudioSupported) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="flex items-center">
          <svg className="w-4 h-4 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.966-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span className="text-yellow-700 text-sm">Audio not supported in this browser</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-gray-700">Audio Feedback</h4>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            audioState === "running" ? "bg-green-500" :
            audioState === "suspended" ? "bg-yellow-500" :
            "bg-red-500"
          }`} />
          <span className="text-xs text-gray-600 capitalize">{audioState}</span>
        </div>
      </div>

      {audioState === "suspended" && (
        <button
          onClick={handleEnableAudio}
          className="w-full bg-blue-600 text-white py-2 px-3 rounded text-sm hover:bg-blue-700 transition-colors mb-3"
        >
          Enable Audio
        </button>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600">Volume:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => audioEngine.setMasterVolume(Number(e.target.value))}
            className="w-16"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600">Playing:</span>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${isPlaying ? "bg-blue-500" : "bg-gray-300"}`} />
            <span className="text-xs text-gray-600">
              {currentNotes.size} note{currentNotes.size !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-gray-200">
        <div className="flex space-x-2">
          <button
            onClick={() => audioEngine.playSuccess()}
            className="flex-1 bg-green-100 text-green-700 py-1 px-2 rounded text-xs hover:bg-green-200 transition-colors"
          >
            ✓ Test
          </button>
          <button
            onClick={() => audioEngine.playError()}
            className="flex-1 bg-red-100 text-red-700 py-1 px-2 rounded text-xs hover:bg-red-200 transition-colors"
          >
            ✗ Test
          </button>
        </div>
      </div>
    </div>
  );
}