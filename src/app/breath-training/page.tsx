"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import MidiStatusCompact from "@/components/MidiStatusCompact";
import AudioFeedback from "@/components/AudioFeedback";

interface BreathExercise {
  id: string;
  name: string;
  description: string;
  duration: number;
  targetPressure: number;
}

const exercises: BreathExercise[] = [
  {
    id: "steady",
    name: "Steady Breath",
    description: "Maintain consistent breath pressure for the entire duration",
    duration: 10,
    targetPressure: 50,
  },
  {
    id: "crescendo",
    name: "Crescendo",
    description: "Gradually increase breath pressure from soft to strong",
    duration: 15,
    targetPressure: 80,
  },
  {
    id: "diminuendo",
    name: "Diminuendo",
    description: "Gradually decrease breath pressure from strong to soft",
    duration: 15,
    targetPressure: 20,
  },
  {
    id: "waves",
    name: "Breath Waves",
    description: "Create smooth waves of breath pressure",
    duration: 20,
    targetPressure: 60,
  },
];

function BreathMeter({ 
  currentPressure, 
  targetPressure, 
  isActive 
}: { 
  currentPressure: number; 
  targetPressure: number; 
  isActive: boolean;
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Breath Pressure</h3>
      
      <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-500 to-blue-300 transition-all duration-200"
             style={{ height: `${currentPressure}%` }}
        />
        
        {isActive && (
          <div 
            className="absolute inset-x-0 border-2 border-red-500 border-dashed"
            style={{ bottom: `${targetPressure}%` }}
          >
            <div className="absolute left-2 -top-6 text-sm font-medium text-red-600">
              Target: {targetPressure}%
            </div>
          </div>
        )}
        
        <div className="absolute right-2 top-2 text-sm font-medium text-gray-700">
          {Math.round(currentPressure)}%
        </div>
      </div>
      
      <div className="mt-4 text-center">
        <div className="text-2xl font-bold text-gray-800">
          {Math.abs(currentPressure - targetPressure) < 5 && isActive ? (
            <span className="text-green-600">Great!</span>
          ) : (
            <span className="text-gray-600">Keep going...</span>
          )}
        </div>
      </div>
    </div>
  );
}

function ExerciseTimer({ 
  duration, 
  isActive, 
  onComplete 
}: { 
  duration: number; 
  isActive: boolean; 
  onComplete: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(duration);
  
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(duration);
      return;
    }
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isActive, duration, onComplete]);
  
  const progress = ((duration - timeLeft) / duration) * 100;
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Exercise Timer</h3>
      
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-gray-800">
          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
        <div className="text-sm text-gray-600">
          {duration - timeLeft}s / {duration}s
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div 
          className="bg-blue-500 h-3 rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function BreathTrainingPage() {
  const [selectedExercise, setSelectedExercise] = useState(exercises[0]);
  const [isActive, setIsActive] = useState(false);
  const [currentPressure, setCurrentPressure] = useState(0);
  const simulationRef = useRef<NodeJS.Timeout | undefined>(undefined);
  
  const startExercise = () => {
    setIsActive(true);
    simulateBreathPressure();
  };
  
  const stopExercise = () => {
    setIsActive(false);
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
    }
    setCurrentPressure(0);
  };
  
  const onExerciseComplete = () => {
    stopExercise();
  };
  
  const simulateBreathPressure = () => {
    let time = 0;
    simulationRef.current = setInterval(() => {
      time += 0.1;
      let pressure = 0;
      
      switch (selectedExercise.id) {
        case "steady":
          pressure = selectedExercise.targetPressure + (Math.random() - 0.5) * 10;
          break;
        case "crescendo":
          pressure = Math.min(80, (time / selectedExercise.duration) * 80) + (Math.random() - 0.5) * 5;
          break;
        case "diminuendo":
          pressure = Math.max(10, 80 - (time / selectedExercise.duration) * 70) + (Math.random() - 0.5) * 5;
          break;
        case "waves":
          pressure = 40 + Math.sin(time * 2) * 20 + (Math.random() - 0.5) * 5;
          break;
        default:
          pressure = Math.random() * 100;
      }
      
      setCurrentPressure(Math.max(0, Math.min(100, pressure)));
    }, 100);
  };
  
  useEffect(() => {
    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current);
      }
    };
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-green-600 hover:text-green-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Breath Training</h1>
          <p className="text-gray-600">
            Develop breath control and expression techniques for the NuEVI
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Exercises</h2>
              <div className="space-y-3">
                {exercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() => {
                      if (isActive) stopExercise();
                      setSelectedExercise(exercise);
                    }}
                    disabled={isActive}
                    className={`w-full p-4 rounded-lg text-left transition-colors ${
                      selectedExercise.id === exercise.id
                        ? "bg-green-100 border-green-300 text-green-800"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    } border ${isActive ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="font-medium">{exercise.name}</div>
                    <div className="text-sm text-gray-600 mt-1">{exercise.description}</div>
                    <div className="text-xs text-gray-500 mt-2">{exercise.duration}s</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Controls</h3>
              <div className="space-y-3">
                <button
                  onClick={startExercise}
                  disabled={isActive}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Start Exercise
                </button>
                <button
                  onClick={stopExercise}
                  disabled={!isActive}
                  className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Stop Exercise
                </button>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> This is a simulation. Connect your NuEVI for real breath training!
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <BreathMeter 
              currentPressure={currentPressure}
              targetPressure={selectedExercise.targetPressure}
              isActive={isActive}
            />
            
            <ExerciseTimer 
              duration={selectedExercise.duration}
              isActive={isActive}
              onComplete={onExerciseComplete}
            />
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Current Exercise: {selectedExercise.name}
              </h3>
              <p className="text-gray-600 mb-4">{selectedExercise.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Tips</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Use diaphragmatic breathing</li>
                    <li>• Keep shoulders relaxed</li>
                    <li>• Focus on smooth, controlled airflow</li>
                    <li>• Practice regularly for best results</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Goals</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Duration: {selectedExercise.duration} seconds</li>
                    <li>• Target pressure: {selectedExercise.targetPressure}%</li>
                    <li>• Stay within ±5% of target</li>
                    <li>• Maintain steady control</li>
                  </ul>
                </div>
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