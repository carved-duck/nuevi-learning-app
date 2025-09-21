"use client";

import { useState } from "react";
import Link from "next/link";
import { NueviFingering } from "@/types/nuevi";
import { nueviFingeringPatterns, getFingeringForNote } from "@/lib/nueviFingerings";
import NueviFingeringChart from "@/components/NueviFingeringChart";
import MidiStatusCompact from "@/components/MidiStatusCompact";
import AudioFeedback from "@/components/AudioFeedback";

export default function FingeringChartsPage() {
  const [selectedFingering, setSelectedFingering] = useState(nueviFingeringPatterns[6]); // Start with G (open)
  
  // Group fingerings by note name for easier navigation
  const noteGroups = nueviFingeringPatterns.reduce((groups, fingering) => {
    const noteName = fingering.note.name;
    if (!groups[noteName]) {
      groups[noteName] = [];
    }
    groups[noteName].push(fingering);
    return groups;
  }, {} as Record<string, NueviFingering[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">NuEVI Fingering Charts</h1>
          <p className="text-gray-600">
            Interactive fingering charts using authentic NuEVI valve combinations (trumpet system)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Select Note</h2>
              <div className="space-y-2">
                {nueviFingeringPatterns.map((fingering) => (
                  <button
                    key={`${fingering.note.name}${fingering.note.octave}`}
                    onClick={() => setSelectedFingering(fingering)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      selectedFingering.note.name === fingering.note.name && 
                      selectedFingering.note.octave === fingering.note.octave
                        ? "bg-blue-100 border-blue-300 text-blue-800"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    } border`}
                  >
                    <div className="font-medium">
                      {fingering.note.name}{fingering.note.octave}
                    </div>
                    <div className="text-sm text-gray-600">
                      {fingering.note.frequency} Hz
                    </div>
                    <div className="text-xs text-blue-600 mt-1">
                      {fingering.valves.k1 && "K1 "}
                      {fingering.valves.k2 && "K2 "}
                      {fingering.valves.k3 && "K3 "}
                      {fingering.valves.k4 && "K4 "}
                      {!fingering.valves.k1 && !fingering.valves.k2 && !fingering.valves.k3 && !fingering.valves.k4 && "Open"}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mt-6">
              <AudioFeedback />
            </div>
            
            <div className="mt-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Reference</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <h4 className="font-medium text-gray-700">Main Valves:</h4>
                  <ul className="text-gray-600 ml-2 space-y-1">
                    <li>K1: -2 semitones</li>
                    <li>K2: -1 semitone</li>
                    <li>K3: -3 semitones</li>
                    <li>K4: -5 semitones (perfect fifth)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Trill Keys:</h4>
                  <ul className="text-gray-600 ml-2 space-y-1">
                    <li>K5: +2 semitones</li>
                    <li>K6: +1 semitone</li>
                    <li>K7: +4 semitones</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <NueviFingeringChart fingering={selectedFingering} />
            
            <div className="mt-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">NuEVI Playing Technique</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Octave Control (Left Hand)</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Thumb controls octave rollers (-3 to +3)</li>
                    <li>• Place thumb BETWEEN rollers, not on them</li>
                    <li>• Mode 2 (default): Highest touched with release memory</li>
                    <li>• Practice smooth octave transitions</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Valve Technique (Right Hand)</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Based on trumpet fingering system</li>
                    <li>• Use fingertips, not finger pads</li>
                    <li>• Keep fingers curved and relaxed</li>
                    <li>• Practice valve combinations slowly</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Breath Control</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Closed system - air slips out sides</li>
                    <li>• Adjust Breath THR for trigger sensitivity</li>
                    <li>• Breath MAX sets full signal level</li>
                    <li>• Practice steady breath pressure</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Expression Controls</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Bite sensor: Vibrato/portamento control</li>
                    <li>• Pitch bend: Up/down pads with proportional control</li>
                    <li>• Vibrato lever: Automatic return to zero</li>
                    <li>• Lip sensor: Additional expression control</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="font-medium text-yellow-800 mb-1">Learning Tip</h3>
                  <p className="text-sm text-yellow-700">
                    Start with open notes (G, C) and gradually add valve combinations. 
                    The NuEVI uses trumpet fingerings, so if you know trumpet, the patterns will be familiar!
                    Focus on smooth breath control before working on complex fingerings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MidiStatusCompact />
    </div>
  );
}