"use client";

import { NueviFingering } from "@/types/nuevi";
import { getValveDescription, getTrillDescription } from "@/lib/nueviFingerings";

interface NueviFingeringChartProps {
  fingering: NueviFingering;
}

export default function NueviFingeringChart({ fingering }: NueviFingeringChartProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-800">
          {fingering.note.name}{fingering.note.octave}
        </h3>
        <p className="text-sm text-gray-600">
          {fingering.note.frequency} Hz • MIDI {fingering.note.midiNumber}
        </p>
        <p className="text-sm text-blue-600 font-medium mt-1">
          {getValveDescription(fingering)}
        </p>
        {getTrillDescription(fingering) && (
          <p className="text-sm text-purple-600 font-medium">
            {getTrillDescription(fingering)}
          </p>
        )}
      </div>
      
      <div className="flex justify-center">
        <div className="relative">
          <svg width="400" height="350" viewBox="0 0 400 350" className="border rounded-lg bg-gray-50">
            {/* NuEVI Body Outline */}
            <rect x="150" y="50" width="100" height="250" rx="20" fill="#e5e7eb" stroke="#6b7280" strokeWidth="2" />
            
            {/* Left Hand - Octave Control */}
            <g>
              <text x="80" y="30" className="text-sm font-semibold" fill="#374151" textAnchor="middle">
                Left Hand
              </text>
              <text x="80" y="45" className="text-xs" fill="#6b7280" textAnchor="middle">
                Octave Control
              </text>
              
              {/* Octave Rollers */}
              {[-3, -2, -1, 0, 1, 2, 3].map((octave, index) => {
                const y = 80 + index * 25;
                const isActive = fingering.octavePosition === octave;
                
                return (
                  <g key={octave}>
                    <rect
                      x="50"
                      y={y}
                      width="60"
                      height="15"
                      rx="7"
                      fill={isActive ? "#3b82f6" : "#d1d5db"}
                      stroke="#6b7280"
                      strokeWidth="1"
                    />
                    <text
                      x="80"
                      y={y + 11}
                      className="text-xs font-medium"
                      fill={isActive ? "white" : "#374151"}
                      textAnchor="middle"
                    >
                      {octave > 0 ? `+${octave}` : octave}
                    </text>
                  </g>
                );
              })}
              
              {/* Thumb Position Indicator */}
              {fingering.octavePosition >= -3 && fingering.octavePosition <= 3 && (
                <polygon
                  points={`115,${95 + (fingering.octavePosition + 3) * 25} 125,${90 + (fingering.octavePosition + 3) * 25} 125,${100 + (fingering.octavePosition + 3) * 25}`}
                  fill="#ef4444"
                />
              )}
            </g>
            
            {/* Right Hand - Main Valves */}
            <g>
              <text x="320" y="30" className="text-sm font-semibold" fill="#374151" textAnchor="middle">
                Right Hand
              </text>
              <text x="320" y="45" className="text-xs" fill="#6b7280" textAnchor="middle">
                Main Valves
              </text>
              
              {/* Main Valves K1-K4 */}
              {[
                { key: "k1", label: "K1 (-2)", x: 290, y: 80, active: fingering.valves.k1 },
                { key: "k2", label: "K2 (-1)", x: 320, y: 80, active: fingering.valves.k2 },
                { key: "k3", label: "K3 (-3)", x: 350, y: 80, active: fingering.valves.k3 },
                { key: "k4", label: "K4 (-5)", x: 320, y: 110, active: fingering.valves.k4 },
              ].map((valve) => (
                <g key={valve.key}>
                  <circle
                    cx={valve.x}
                    cy={valve.y}
                    r="18"
                    fill={valve.active ? "#3b82f6" : "#f3f4f6"}
                    stroke="#6b7280"
                    strokeWidth="2"
                  />
                  <text
                    x={valve.x}
                    y={valve.y - 5}
                    className="text-xs font-bold"
                    fill={valve.active ? "white" : "#374151"}
                    textAnchor="middle"
                  >
                    {valve.key.toUpperCase()}
                  </text>
                  <text
                    x={valve.x}
                    y={valve.y + 8}
                    className="text-xs"
                    fill={valve.active ? "white" : "#6b7280"}
                    textAnchor="middle"
                  >
                    {valve.label.split(" ")[1]}
                  </text>
                </g>
              ))}
              
              {/* Trill Keys K5-K7 */}
              <text x="320" y="160" className="text-xs" fill="#6b7280" textAnchor="middle">
                Trill Keys
              </text>
              
              {[
                { key: "k5", label: "T1 (+2)", x: 290, y: 180, active: fingering.trillKeys.k5 },
                { key: "k6", label: "T2 (+1)", x: 320, y: 180, active: fingering.trillKeys.k6 },
                { key: "k7", label: "T3 (+4)", x: 350, y: 180, active: fingering.trillKeys.k7 },
              ].map((trill) => (
                <g key={trill.key}>
                  <circle
                    cx={trill.x}
                    cy={trill.y}
                    r="12"
                    fill={trill.active ? "#8b5cf6" : "#f3f4f6"}
                    stroke="#6b7280"
                    strokeWidth="2"
                  />
                  <text
                    x={trill.x}
                    y={trill.y - 2}
                    className="text-xs font-bold"
                    fill={trill.active ? "white" : "#374151"}
                    textAnchor="middle"
                  >
                    {trill.key.toUpperCase()}
                  </text>
                  <text
                    x={trill.x}
                    y={trill.y + 10}
                    className="text-xs"
                    fill={trill.active ? "white" : "#6b7280"}
                    textAnchor="middle"
                  >
                    {trill.label.split(" ")[1]}
                  </text>
                </g>
              ))}
              
              {/* Special Keys */}
              <text x="320" y="230" className="text-xs" fill="#6b7280" textAnchor="middle">
                Special Keys
              </text>
              
              {[
                { key: "special", label: "SPECIAL", x: 295, y: 250, active: fingering.specialKeys.special },
                { key: "mod", label: "MOD", x: 345, y: 250, active: fingering.specialKeys.mod },
              ].map((special) => (
                <g key={special.key}>
                  <rect
                    x={special.x - 15}
                    y={special.y - 8}
                    width="30"
                    height="16"
                    rx="3"
                    fill={special.active ? "#ef4444" : "#f3f4f6"}
                    stroke="#6b7280"
                    strokeWidth="2"
                  />
                  <text
                    x={special.x}
                    y={special.y + 3}
                    className="text-xs font-bold"
                    fill={special.active ? "white" : "#374151"}
                    textAnchor="middle"
                  >
                    {special.label}
                  </text>
                </g>
              ))}
            </g>
            
            {/* Breath Sensor Indicator */}
            <g>
              <text x="200" y="320" className="text-xs" fill="#6b7280" textAnchor="middle">
                Breath Sensor
              </text>
              <circle cx="200" cy="330" r="8" fill="#10b981" stroke="#065f46" strokeWidth="2" />
              <text x="200" y="334" className="text-xs font-bold" fill="white" textAnchor="middle">
                B
              </text>
            </g>
          </svg>
        </div>
      </div>
      
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Valve Combination</h4>
          <p className="text-sm text-blue-700">
            {getValveDescription(fingering)}
          </p>
          {fingering.valves.k1 && <p className="text-xs text-blue-600">• K1: -2 semitones</p>}
          {fingering.valves.k2 && <p className="text-xs text-blue-600">• K2: -1 semitone</p>}
          {fingering.valves.k3 && <p className="text-xs text-blue-600">• K3: -3 semitones</p>}
          {fingering.valves.k4 && <p className="text-xs text-blue-600">• K4: -5 semitones (perfect fifth)</p>}
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-semibold text-gray-800 mb-2">Octave Position</h4>
          <p className="text-sm text-gray-700">
            Thumb position: {fingering.octavePosition > 0 ? `+${fingering.octavePosition}` : fingering.octavePosition} octaves
          </p>
          <p className="text-xs text-gray-600 mt-1">
            Place thumb BETWEEN rollers, not on them
          </p>
        </div>
      </div>
    </div>
  );
}