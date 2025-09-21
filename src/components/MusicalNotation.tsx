"use client";

import { Note, NueviFingering } from "@/types/nuevi";
import { getFingeringForNote, getValveDescription } from "@/lib/nueviFingerings";

interface MusicalNotationProps {
  notes: Note[];
  currentNoteIndex?: number;
  showFingerings?: boolean;
  clef?: "treble" | "bass";
}

export default function MusicalNotation({ 
  notes, 
  currentNoteIndex = -1, 
  showFingerings = true,
  clef = "treble" 
}: MusicalNotationProps) {
  // Calculate staff position for note (treble clef)
  const getStaffPosition = (note: Note): number => {
    // Map note names to positions relative to middle C (C4 = 0)
    const noteMap: { [key: string]: number } = {
      "C": 0, "D": 1, "E": 2, "F": 3, "G": 4, "A": 5, "B": 6
    };
    
    const baseNote = noteMap[note.name.charAt(0)];
    const octaveOffset = (note.octave - 4) * 7;
    
    return baseNote + octaveOffset;
  };

  // Get Y position on staff (treble clef staff lines)
  const getYPosition = (staffPosition: number): number => {
    // Treble clef staff lines (from bottom to top):
    // E4 = line 0 (y=140) = staffPosition 2
    // F4 = space 0 (y=135) = staffPosition 3
    // G4 = line 1 (y=130) = staffPosition 4
    // A4 = space 1 (y=125) = staffPosition 5
    // B4 = line 2 (y=120) = staffPosition 6
    // C5 = space 2 (y=115) = staffPosition 7
    // D5 = line 3 (y=110) = staffPosition 8
    // E5 = space 3 (y=105) = staffPosition 9
    // F5 = line 4 (y=100) = staffPosition 10
    
    // E4 (staffPosition 2) should be at y=140
    // Each half-step = 5 pixels vertical spacing
    const e4Position = 2;
    const e4Y = 140;
    
    return e4Y - (staffPosition - e4Position) * 5;
  };

  // Check if note needs ledger lines
  const needsLedgerLines = (staffPosition: number): number[] => {
    const ledgerLines = [];
    
    // Below staff (C4 and below need ledger lines)
    if (staffPosition <= 0) {
      for (let i = 0; i >= staffPosition; i -= 2) {
        if (i <= 0) ledgerLines.push(i);
      }
    }
    
    // Above staff (A5 and above need ledger lines) 
    if (staffPosition >= 12) {
      for (let i = 12; i <= staffPosition; i += 2) {
        if (i >= 12) ledgerLines.push(i);
      }
    }
    
    return ledgerLines;
  };

  const staffWidth = Math.max(600, notes.length * 80 + 100);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Musical Notation with Fingerings</h3>
      
      <div className="overflow-x-auto">
        <svg width={staffWidth} height="280" viewBox={`0 0 ${staffWidth} 280`} className="border rounded-lg bg-white">
          {/* Staff Lines */}
          {[0, 1, 2, 3, 4].map((line) => (
            <line
              key={line}
              x1="50"
              y1={100 + line * 10}
              x2={staffWidth - 50}
              y2={100 + line * 10}
              stroke="#333"
              strokeWidth="1"
            />
          ))}
          
          {/* Treble Clef */}
          <text x="60" y="125" className="text-3xl" fill="#333" fontFamily="serif">
            𝄞
          </text>
          
          {/* Notes */}
          {notes.map((note, index) => {
            const staffPosition = getStaffPosition(note);
            const yPos = getYPosition(staffPosition);
            const xPos = 120 + index * 80;
            const isCurrentNote = index === currentNoteIndex;
            const fingering = getFingeringForNote(note.name, note.octave);
            const ledgerLines = needsLedgerLines(staffPosition);
            
            return (
              <g key={`${note.name}${note.octave}-${index}`}>
                {/* Ledger Lines */}
                {ledgerLines.map((ledgerPos) => (
                  <line
                    key={ledgerPos}
                    x1={xPos - 15}
                    y1={getYPosition(ledgerPos)}
                    x2={xPos + 15}
                    y2={getYPosition(ledgerPos)}
                    stroke="#333"
                    strokeWidth="1"
                  />
                ))}
                
                {/* Note Head */}
                <ellipse
                  cx={xPos}
                  cy={yPos}
                  rx="8"
                  ry="6"
                  fill={isCurrentNote ? "#3b82f6" : "#333"}
                  stroke={isCurrentNote ? "#1d4ed8" : "#333"}
                  strokeWidth="1"
                />
                
                {/* Stem */}
                <line
                  x1={xPos + (yPos < 130 ? -8 : 8)}
                  y1={yPos}
                  x2={xPos + (yPos < 130 ? -8 : 8)}
                  y2={yPos + (yPos < 130 ? 35 : -35)}
                  stroke={isCurrentNote ? "#3b82f6" : "#333"}
                  strokeWidth="2"
                />
                
                {/* Note Name */}
                <text
                  x={xPos}
                  y={yPos - 20}
                  className="text-sm font-medium"
                  fill={isCurrentNote ? "#3b82f6" : "#666"}
                  textAnchor="middle"
                >
                  {note.name.replace('#', '♯').replace('b', '♭')}
                </text>
                
                {/* Accidentals */}
                {note.name.includes("#") && (
                  <text
                    x={xPos - 15}
                    y={yPos + 5}
                    className="text-lg"
                    fill={isCurrentNote ? "#3b82f6" : "#333"}
                    textAnchor="middle"
                  >
                    ♯
                  </text>
                )}
                {note.name.includes("b") && (
                  <text
                    x={xPos - 15}
                    y={yPos + 5}
                    className="text-lg"
                    fill={isCurrentNote ? "#3b82f6" : "#333"}
                    textAnchor="middle"
                  >
                    ♭
                  </text>
                )}
                
                {/* Fingering Below */}
                {showFingerings && fingering && (
                  <g>
                    <text
                      x={xPos}
                      y={yPos + 50}
                      className="text-xs font-medium"
                      fill={isCurrentNote ? "#3b82f6" : "#666"}
                      textAnchor="middle"
                    >
                      {getValveDescription(fingering)}
                    </text>
                    
                    {/* Valve indicators */}
                    <g>
                      {[
                        { valve: fingering.valves.k1, x: xPos - 15, label: "1" },
                        { valve: fingering.valves.k2, x: xPos - 5, label: "2" },
                        { valve: fingering.valves.k3, x: xPos + 5, label: "3" },
                        { valve: fingering.valves.k4, x: xPos + 15, label: "4" },
                      ].map((valveInfo, vIndex) => (
                        <g key={vIndex}>
                          <circle
                            cx={valveInfo.x}
                            cy={yPos + 65}
                            r="6"
                            fill={valveInfo.valve ? "#3b82f6" : "#f3f4f6"}
                            stroke="#6b7280"
                            strokeWidth="1"
                          />
                          <text
                            x={valveInfo.x}
                            y={yPos + 69}
                            className="text-xs font-bold"
                            fill={valveInfo.valve ? "white" : "#6b7280"}
                            textAnchor="middle"
                          >
                            {valveInfo.label}
                          </text>
                        </g>
                      ))}
                    </g>
                  </g>
                )}
              </g>
            );
          })}
          
          {/* Current Note Indicator Arrow */}
          {currentNoteIndex >= 0 && currentNoteIndex < notes.length && (
            <polygon
              points={`${120 + currentNoteIndex * 80 - 5},85 ${120 + currentNoteIndex * 80 + 5},85 ${120 + currentNoteIndex * 80},75`}
              fill="#3b82f6"
            />
          )}
        </svg>
      </div>
      
      {showFingerings && (
        <div className="mt-4 bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Fingering Legend</h4>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-blue-700">Pressed valve</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-gray-200 rounded-full border border-gray-400"></div>
              <span className="text-gray-600">Open valve</span>
            </div>
            <div className="text-gray-600">
              Numbers: 1=K1(-2), 2=K2(-1), 3=K3(-3), 4=K4(-5)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}