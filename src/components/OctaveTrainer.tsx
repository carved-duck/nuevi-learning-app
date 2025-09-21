"use client";

import { useState, useEffect } from "react";

interface OctaveTrainerProps {
  targetOctave: number;
  onCorrect: () => void;
  onIncorrect: () => void;
}

export default function OctaveTrainer({ targetOctave, onCorrect, onIncorrect }: OctaveTrainerProps) {
  const [currentOctave, setCurrentOctave] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const octavePositions = [-3, -2, -1, 0, 1, 2, 3];

  const handleOctaveSelect = (octave: number) => {
    setCurrentOctave(octave);
    if (octave === targetOctave) {
      onCorrect();
    } else {
      onIncorrect();
    }
  };

  const resetTrainer = () => {
    setCurrentOctave(0);
    setIsActive(false);
  };

  useEffect(() => {
    if (isActive) {
      resetTrainer();
    }
  }, [targetOctave]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Octave Control Training</h3>
        <p className="text-gray-600 mb-4">
          Place your thumb to select octave position: 
          <span className="font-bold text-blue-600 ml-2">
            {targetOctave > 0 ? `+${targetOctave}` : targetOctave}
          </span>
        </p>
      </div>

      <div className="flex justify-center mb-6">
        <div className="relative">
          <svg width="200" height="400" viewBox="0 0 200 400" className="border rounded-lg bg-gray-50">
            {/* NuEVI Left Side Outline */}
            <rect x="70" y="50" width="60" height="300" rx="15" fill="#e5e7eb" stroke="#6b7280" strokeWidth="2" />
            
            <text x="100" y="40" className="text-sm font-semibold" fill="#374151" textAnchor="middle">
              Left Hand - Octave Control
            </text>
            
            {/* Octave Rollers */}
            {octavePositions.map((octave, index) => {
              const y = 80 + index * 35;
              const isTarget = octave === targetOctave;
              const isSelected = octave === currentOctave;
              const isCorrect = isSelected && isTarget;
              const isIncorrect = isSelected && !isTarget;
              
              return (
                <g key={octave}>
                  <rect
                    x="50"
                    y={y}
                    width="100"
                    height="25"
                    rx="12"
                    fill={
                      isCorrect ? "#10b981" :
                      isIncorrect ? "#ef4444" :
                      isTarget ? "#fbbf24" :
                      isSelected ? "#6b7280" :
                      "#f3f4f6"
                    }
                    stroke={isTarget ? "#f59e0b" : "#6b7280"}
                    strokeWidth={isTarget ? "3" : "2"}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => handleOctaveSelect(octave)}
                  />
                  <text
                    x="100"
                    y={y + 17}
                    className="text-sm font-medium cursor-pointer"
                    fill={
                      isCorrect || isIncorrect || isSelected ? "white" :
                      isTarget ? "#92400e" :
                      "#374151"
                    }
                    textAnchor="middle"
                    onClick={() => handleOctaveSelect(octave)}
                  >
                    {octave > 0 ? `+${octave}` : octave}
                  </text>
                  
                  {/* Thumb placement indicator */}
                  {isSelected && (
                    <g>
                      <circle cx="160" cy={y + 12} r="8" fill="#1f2937" stroke="white" strokeWidth="2" />
                      <text x="160" y={y + 16} className="text-xs font-bold" fill="white" textAnchor="middle">
                        👍
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
            
            {/* Instructions */}
            <text x="100" y="380" className="text-xs" fill="#6b7280" textAnchor="middle">
              Click rollers to practice thumb placement
            </text>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Technique Tips</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Place thumb BETWEEN rollers, not on them</li>
            <li>• Use the side/edge of your thumb</li>
            <li>• Gentle pressure activates the sensors</li>
            <li>• Practice smooth transitions between octaves</li>
          </ul>
        </div>
        
        <div className="bg-yellow-50 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">Mode 2 Behavior</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• Highest touched roller determines octave</li>
            <li>• Release memory maintains last position</li>
            <li>• Default setting on most NuEVIs</li>
            <li>• Allows for expressive octave control</li>
          </ul>
        </div>
      </div>

      <div className="mt-4 text-center">
        <button
          onClick={resetTrainer}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Reset Training
        </button>
      </div>
    </div>
  );
}