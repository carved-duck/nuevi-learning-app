"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Scale } from "@/types/nuevi";
import MidiStatusCompact from "@/components/MidiStatusCompact";
import MusicalNotation from "@/components/MusicalNotation";
import AudioFeedback from "@/components/AudioFeedback";

const scales: Scale[] = [
  {
    name: "C Major",
    notes: [
      { name: "C", octave: 4, frequency: 261.63, midiNumber: 60 },
      { name: "D", octave: 4, frequency: 293.66, midiNumber: 62 },
      { name: "E", octave: 4, frequency: 329.63, midiNumber: 64 },
      { name: "F", octave: 4, frequency: 349.23, midiNumber: 65 },
      { name: "G", octave: 4, frequency: 392.00, midiNumber: 67 },
      { name: "A", octave: 4, frequency: 440.00, midiNumber: 69 },
      { name: "B", octave: 4, frequency: 493.88, midiNumber: 71 },
      { name: "C", octave: 5, frequency: 523.25, midiNumber: 72 },
    ],
    fingerings: [],
  },
  {
    name: "G Major",
    notes: [
      { name: "G", octave: 4, frequency: 392.00, midiNumber: 67 },
      { name: "A", octave: 4, frequency: 440.00, midiNumber: 69 },
      { name: "B", octave: 4, frequency: 493.88, midiNumber: 71 },
      { name: "C", octave: 5, frequency: 523.25, midiNumber: 72 },
      { name: "D", octave: 5, frequency: 587.33, midiNumber: 74 },
      { name: "E", octave: 5, frequency: 659.25, midiNumber: 76 },
      { name: "F#", octave: 5, frequency: 739.99, midiNumber: 78 },
      { name: "G", octave: 5, frequency: 783.99, midiNumber: 79 },
    ],
    fingerings: [],
  },
  {
    name: "D Major",
    notes: [
      { name: "D", octave: 4, frequency: 293.66, midiNumber: 62 },
      { name: "E", octave: 4, frequency: 329.63, midiNumber: 64 },
      { name: "F#", octave: 4, frequency: 369.99, midiNumber: 66 },
      { name: "G", octave: 4, frequency: 392.00, midiNumber: 67 },
      { name: "A", octave: 4, frequency: 440.00, midiNumber: 69 },
      { name: "B", octave: 4, frequency: 493.88, midiNumber: 71 },
      { name: "C#", octave: 5, frequency: 554.37, midiNumber: 73 },
      { name: "D", octave: 5, frequency: 587.33, midiNumber: 74 },
    ],
    fingerings: [],
  },
];

const tempos = [60, 80, 100, 120, 140];

function ScaleVisualizer({ 
  scale, 
  currentNoteIndex, 
  isPlaying 
}: { 
  scale: Scale; 
  currentNoteIndex: number; 
  isPlaying: boolean;
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {scale.name} Scale
      </h3>
      
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 justify-center">
          {scale.notes.map((note, index) => (
            <div
              key={`${note.name}${note.octave}-${index}`}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                isPlaying && index === currentNoteIndex
                  ? "bg-purple-500 text-white scale-110 shadow-lg"
                  : index <= currentNoteIndex && isPlaying
                  ? "bg-purple-200 text-purple-800"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {note.name}
              <span className="text-xs">{note.octave}</span>
            </div>
          ))}
        </div>
        
        <div className="text-center">
          {isPlaying && (
            <div className="text-lg font-medium text-purple-600">
              Playing: {scale.notes[currentNoteIndex]?.name}{scale.notes[currentNoteIndex]?.octave}
              <div className="text-sm text-gray-600 mt-1">
                {scale.notes[currentNoteIndex]?.frequency.toFixed(2)} Hz
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetronomeVisualizer({ 
  tempo, 
  isActive 
}: { 
  tempo: number; 
  isActive: boolean;
}) {
  const [beat, setBeat] = useState(0);
  
  useEffect(() => {
    if (!isActive) return;
    
    const interval = setInterval(() => {
      setBeat((prev) => (prev + 1) % 4);
    }, (60 / tempo) * 1000);
    
    return () => clearInterval(interval);
  }, [isActive, tempo]);
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Metronome</h3>
      
      <div className="text-center mb-4">
        <div className="text-2xl font-bold text-gray-800">
          {tempo} BPM
        </div>
      </div>
      
      <div className="flex justify-center space-x-2 mb-4">
        {[0, 1, 2, 3].map((beatIndex) => (
          <div
            key={beatIndex}
            className={`w-4 h-4 rounded-full transition-all duration-150 ${
              isActive && beat === beatIndex
                ? "bg-red-500 scale-125"
                : "bg-gray-300"
            }`}
          />
        ))}
      </div>
      
      <div className="text-center text-sm text-gray-600">
        Beat: {beat + 1}/4
      </div>
    </div>
  );
}

export default function ScalePracticePage() {
  const [selectedScale, setSelectedScale] = useState(scales[0]);
  const [selectedTempo, setSelectedTempo] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [practiceMode, setPracticeMode] = useState<"ascending" | "descending" | "both">("ascending");
  
  useEffect(() => {
    if (!isPlaying) return;
    
    const noteInterval = (60 / selectedTempo) * 1000;
    const timeout = setTimeout(() => {
      if (practiceMode === "ascending" || (practiceMode === "both" && direction === "up")) {
        if (currentNoteIndex < selectedScale.notes.length - 1) {
          setCurrentNoteIndex(prev => prev + 1);
        } else if (practiceMode === "both") {
          setDirection("down");
          setCurrentNoteIndex(prev => prev - 1);
        } else {
          setCurrentNoteIndex(0);
        }
      } else if (practiceMode === "descending" || (practiceMode === "both" && direction === "down")) {
        if (currentNoteIndex > 0) {
          setCurrentNoteIndex(prev => prev - 1);
        } else if (practiceMode === "both") {
          setDirection("up");
          setCurrentNoteIndex(prev => prev + 1);
        } else {
          setCurrentNoteIndex(selectedScale.notes.length - 1);
        }
      }
    }, noteInterval);
    
    return () => clearTimeout(timeout);
  }, [isPlaying, currentNoteIndex, selectedTempo, selectedScale.notes.length, direction, practiceMode]);
  
  const startPractice = () => {
    setIsPlaying(true);
    if (practiceMode === "descending") {
      setCurrentNoteIndex(selectedScale.notes.length - 1);
      setDirection("down");
    } else {
      setCurrentNoteIndex(0);
      setDirection("up");
    }
  };
  
  const stopPractice = () => {
    setIsPlaying(false);
    setCurrentNoteIndex(0);
    setDirection("up");
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-violet-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-purple-600 hover:text-purple-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Scale Practice</h1>
          <p className="text-gray-600">
            Practice scales with visual guidance and metronome support
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Scale Selection</h2>
              <div className="space-y-2">
                {scales.map((scale) => (
                  <button
                    key={scale.name}
                    onClick={() => {
                      if (isPlaying) stopPractice();
                      setSelectedScale(scale);
                    }}
                    disabled={isPlaying}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      selectedScale.name === scale.name
                        ? "bg-purple-100 border-purple-300 text-purple-800"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    } border ${isPlaying ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {scale.name}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Settings</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Practice Mode
                  </label>
                  <select
                    value={practiceMode}
                    onChange={(e) => setPracticeMode(e.target.value as "ascending" | "descending" | "both")}
                    disabled={isPlaying}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                  >
                    <option value="ascending">Ascending Only</option>
                    <option value="descending">Descending Only</option>
                    <option value="both">Both Directions</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tempo: {selectedTempo} BPM
                  </label>
                  <select
                    value={selectedTempo}
                    onChange={(e) => setSelectedTempo(Number(e.target.value))}
                    disabled={isPlaying}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                  >
                    {tempos.map((tempo) => (
                      <option key={tempo} value={tempo}>
                        {tempo} BPM
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Controls</h3>
              <div className="space-y-3">
                <button
                  onClick={startPractice}
                  disabled={isPlaying}
                  className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Start Practice
                </button>
                <button
                  onClick={stopPractice}
                  disabled={!isPlaying}
                  className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Stop Practice
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <MusicalNotation 
              notes={selectedScale.notes}
              currentNoteIndex={isPlaying ? currentNoteIndex : -1}
              showFingerings={true}
            />
            
            <ScaleVisualizer 
              scale={selectedScale}
              currentNoteIndex={currentNoteIndex}
              isPlaying={isPlaying}
            />
            
            <MetronomeVisualizer 
              tempo={selectedTempo}
              isActive={isPlaying}
            />
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Scale Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Notes in {selectedScale.name}</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedScale.notes.map((note, index) => (
                      <span
                        key={`${note.name}${note.octave}-info-${index}`}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                      >
                        {note.name}{note.octave}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Practice Tips</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Start slow and gradually increase tempo</li>
                    <li>• Focus on even note spacing</li>
                    <li>• Pay attention to intonation</li>
                    <li>• Practice with proper breath support</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-800">
                  <strong>Current Mode:</strong> {
                    practiceMode === "ascending" ? "Ascending only" :
                    practiceMode === "descending" ? "Descending only" :
                    "Both directions"
                  } at {selectedTempo} BPM
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MidiStatusCompact />
      <div className="fixed bottom-4 left-4 z-50">
        <AudioFeedback />
      </div>
    </div>
  );
}