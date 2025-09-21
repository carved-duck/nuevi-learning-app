"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import OctaveTrainer from "@/components/OctaveTrainer";
import MidiStatusCompact from "@/components/MidiStatusCompact";
import AudioFeedback from "@/components/AudioFeedback";

const octaveExercises = [
  { name: "Center Position", octave: 0, description: "Start with the center (0) position" },
  { name: "Up One Octave", octave: 1, description: "Move up one octave (+1)" },
  { name: "Down One Octave", octave: -1, description: "Move down one octave (-1)" },
  { name: "Up Two Octaves", octave: 2, description: "Move up two octaves (+2)" },
  { name: "Down Two Octaves", octave: -2, description: "Move down two octaves (-2)" },
  { name: "Maximum High", octave: 3, description: "Highest position (+3)" },
  { name: "Maximum Low", octave: -3, description: "Lowest position (-3)" },
];

export default function OctaveTrainingPage() {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isRandomMode, setIsRandomMode] = useState(false);
  const [feedback, setFeedback] = useState<string>("");

  const exercise = octaveExercises[currentExercise];

  const handleCorrect = () => {
    setScore(score + 1);
    setAttempts(attempts + 1);
    setFeedback("✅ Correct! Great octave control!");
    
    setTimeout(() => {
      if (isRandomMode) {
        setCurrentExercise(Math.floor(Math.random() * octaveExercises.length));
      } else if (currentExercise < octaveExercises.length - 1) {
        setCurrentExercise(currentExercise + 1);
      } else {
        setCurrentExercise(0); // Loop back to start
      }
      setFeedback("");
    }, 1500);
  };

  const handleIncorrect = () => {
    setAttempts(attempts + 1);
    setFeedback("❌ Try again! Remember to place thumb between rollers.");
    
    setTimeout(() => {
      setFeedback("");
    }, 2000);
  };

  const resetTraining = () => {
    setScore(0);
    setAttempts(0);
    setCurrentExercise(0);
    setFeedback("");
  };

  const accuracy = attempts > 0 ? ((score / attempts) * 100).toFixed(1) : "0";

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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Octave Control Training</h1>
          <p className="text-gray-600">
            Master the NuEVI&apos;s unique octave control system with your left thumb
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Exercise</h2>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-medium text-green-800">{exercise.name}</h3>
                  <p className="text-sm text-green-700 mt-1">{exercise.description}</p>
                </div>
                
                {feedback && (
                  <div className={`p-3 rounded-lg ${
                    feedback.includes("✅") 
                      ? "bg-green-100 border border-green-300 text-green-800"
                      : "bg-red-100 border border-red-300 text-red-800"
                  }`}>
                    {feedback}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{score}</div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
                  <div className="text-sm text-gray-600">Accuracy</div>
                </div>
              </div>
              <div className="mt-4 text-center text-sm text-gray-600">
                {attempts} total attempts
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Training Options</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={isRandomMode}
                    onChange={(e) => setIsRandomMode(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Random exercises</span>
                </label>
                
                <button
                  onClick={resetTraining}
                  className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Reset Training
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <OctaveTrainer 
              targetOctave={exercise.octave}
              onCorrect={handleCorrect}
              onIncorrect={handleIncorrect}
            />

            <div className="mt-6 bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Understanding Octave Control</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Physical Technique</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Use the side edge of your thumb</li>
                    <li>• Place thumb BETWEEN rollers, not on top</li>
                    <li>• Light pressure is sufficient</li>
                    <li>• Keep thumb relaxed and curved</li>
                    <li>• Practice slow, deliberate movements</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Mode 2 Operation</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Highest touched roller determines octave</li>
                    <li>• Release memory maintains position</li>
                    <li>• Smooth transitions between octaves</li>
                    <li>• No need to lift completely off</li>
                    <li>• Default setting on most NuEVIs</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Common Mistakes</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Pressing too hard on rollers</li>
                    <li>• Placing thumb on top of roller</li>
                    <li>• Moving thumb too quickly</li>
                    <li>• Not using the side edge of thumb</li>
                    <li>• Forgetting about release memory</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Practice Tips</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Start with center position (0)</li>
                    <li>• Practice one octave up/down first</li>
                    <li>• Focus on smooth transitions</li>
                    <li>• Use with breath control exercises</li>
                    <li>• Record yourself to check consistency</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="font-medium text-blue-800 mb-1">Professional Tip</h3>
                  <p className="text-sm text-blue-700">
                    The octave control is one of the most expressive features of the NuEVI. 
                    Master this technique to unlock seamless melodic lines across multiple octaves. 
                    Many professional EVI players use octave jumps as a signature part of their playing style.
                  </p>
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