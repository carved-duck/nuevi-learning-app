"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { RhythmPattern } from "@/types/nuevi";
import MidiStatusCompact from "@/components/MidiStatusCompact";
import AudioFeedback from "@/components/AudioFeedback";

const rhythmPatterns: RhythmPattern[] = [
  {
    id: "basic-quarter",
    name: "Basic Quarters",
    beats: [true, true, true, true],
    tempo: 100,
  },
  {
    id: "basic-eighth",
    name: "Basic Eighths",
    beats: [true, true, true, true, true, true, true, true],
    tempo: 100,
  },
  {
    id: "syncopated",
    name: "Syncopated",
    beats: [true, false, true, false, true, true, false, true],
    tempo: 120,
  },
  {
    id: "triplets",
    name: "Triplets",
    beats: [true, false, false, true, false, false, true, false, false],
    tempo: 90,
  },
  {
    id: "complex",
    name: "Complex Pattern",
    beats: [true, false, true, true, false, false, true, false, true, false, false, true],
    tempo: 110,
  },
];

const difficulties = ["Easy", "Medium", "Hard"];

function RhythmVisualizer({ 
  pattern, 
  currentBeat, 
  isPlaying,
  playerHits 
}: { 
  pattern: RhythmPattern; 
  currentBeat: number; 
  isPlaying: boolean;
  playerHits: boolean[];
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {pattern.name} - {pattern.tempo} BPM
      </h3>
      
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Pattern</h4>
          <div className="flex flex-wrap gap-2 justify-center">
            {pattern.beats.map((shouldHit, index) => (
              <div
                key={index}
                className={`w-12 h-12 rounded-lg flex items-center justify-center text-sm font-medium transition-all duration-150 border-2 ${
                  isPlaying && index === currentBeat
                    ? shouldHit
                      ? "bg-red-500 text-white border-red-600 scale-110 shadow-lg"
                      : "bg-gray-400 text-white border-gray-500 scale-110"
                    : shouldHit
                    ? "bg-red-100 text-red-800 border-red-300"
                    : "bg-gray-100 text-gray-600 border-gray-300"
                }`}
              >
                {shouldHit ? "♪" : "○"}
              </div>
            ))}
          </div>
        </div>
        
        {playerHits.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Your Performance</h4>
            <div className="flex flex-wrap gap-2 justify-center">
              {pattern.beats.map((shouldHit, index) => {
                const playerHit = index < playerHits.length ? playerHits[index] : false;
                const isCorrect = shouldHit === playerHit;
                
                return (
                  <div
                    key={index}
                    className={`w-12 h-12 rounded-lg flex items-center justify-center text-sm font-medium border-2 ${
                      index < playerHits.length
                        ? isCorrect
                          ? "bg-green-100 text-green-800 border-green-300"
                          : "bg-red-100 text-red-800 border-red-300"
                        : "bg-gray-50 text-gray-400 border-gray-200"
                    }`}
                  >
                    {index < playerHits.length ? (playerHit ? "♪" : "○") : "?"}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreDisplay({ 
  score, 
  accuracy, 
  streak 
}: { 
  score: number; 
  accuracy: number; 
  streak: number;
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance</h3>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{score}</div>
          <div className="text-sm text-gray-600">Score</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{accuracy.toFixed(1)}%</div>
          <div className="text-sm text-gray-600">Accuracy</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{streak}</div>
          <div className="text-sm text-gray-600">Streak</div>
        </div>
      </div>
    </div>
  );
}

export default function RhythmGamePage() {
  const [selectedPattern, setSelectedPattern] = useState(rhythmPatterns[0]);
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [playerHits, setPlayerHits] = useState<boolean[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  
  const gameIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  
  const accuracy = playerHits.length > 0 
    ? (playerHits.filter((hit, index) => hit === selectedPattern.beats[index]).length / playerHits.length) * 100
    : 0;
  
  const startGame = () => {
    setGameStarted(true);
    setIsPlaying(true);
    setCurrentBeat(0);
    setPlayerHits([]);
    setScore(0);
    setStreak(0);
    setRound(1);
    
    const beatInterval = (60 / selectedPattern.tempo) * 1000;
    
    gameIntervalRef.current = setInterval(() => {
      setCurrentBeat((prev) => {
        const nextBeat = prev + 1;
        if (nextBeat >= selectedPattern.beats.length) {
          return 0;
        }
        return nextBeat;
      });
    }, beatInterval);
  };
  
  const stopGame = () => {
    setIsPlaying(false);
    setGameStarted(false);
    setCurrentBeat(0);
    if (gameIntervalRef.current) {
      clearInterval(gameIntervalRef.current);
    }
  };
  
  const handlePlayerInput = (hit: boolean) => {
    if (!isPlaying || !gameStarted) return;
    
    const newPlayerHits = [...playerHits, hit];
    setPlayerHits(newPlayerHits);
    
    const shouldHit = selectedPattern.beats[currentBeat];
    const isCorrect = hit === shouldHit;
    
    if (isCorrect) {
      setScore(prev => prev + 10 + streak);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }
    
    if (newPlayerHits.length >= selectedPattern.beats.length) {
      setTimeout(() => {
        setPlayerHits([]);
        setRound(prev => prev + 1);
        setCurrentBeat(0);
      }, 500);
    }
  };
  
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        handlePlayerInput(true);
      }
    };
    
    if (isPlaying && gameStarted) {
      window.addEventListener("keydown", handleKeyPress);
    }
    
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [isPlaying, gameStarted, currentBeat]);
  
  useEffect(() => {
    return () => {
      if (gameIntervalRef.current) {
        clearInterval(gameIntervalRef.current);
      }
    };
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-red-600 hover:text-red-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Rhythm Game</h1>
          <p className="text-gray-600">
            Test your timing skills with fun rhythm challenges
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Game Setup</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rhythm Pattern
                  </label>
                  <select
                    value={selectedPattern.id}
                    onChange={(e) => {
                      const pattern = rhythmPatterns.find(p => p.id === e.target.value);
                      if (pattern && !isPlaying) setSelectedPattern(pattern);
                    }}
                    disabled={isPlaying}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:opacity-50"
                  >
                    {rhythmPatterns.map((pattern) => (
                      <option key={pattern.id} value={pattern.id}>
                        {pattern.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    disabled={isPlaying}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:opacity-50"
                  >
                    {difficulties.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty}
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
                  onClick={startGame}
                  disabled={isPlaying}
                  className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Start Game
                </button>
                <button
                  onClick={stopGame}
                  disabled={!isPlaying}
                  className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Stop Game
                </button>
              </div>
              
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => handlePlayerInput(true)}
                  disabled={!isPlaying}
                  className="w-full bg-blue-600 text-white py-4 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
                >
                  Hit! (Space)
                </button>
                <button
                  onClick={() => handlePlayerInput(false)}
                  disabled={!isPlaying}
                  className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Rest
                </button>
              </div>
            </div>
            
            {gameStarted && (
              <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Round {round}</h3>
                <div className="text-sm text-gray-600">
                  Beat: {currentBeat + 1}/{selectedPattern.beats.length}
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentBeat + 1) / selectedPattern.beats.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <RhythmVisualizer 
              pattern={selectedPattern}
              currentBeat={currentBeat}
              isPlaying={isPlaying && gameStarted}
              playerHits={playerHits}
            />
            
            <ScoreDisplay 
              score={score}
              accuracy={accuracy}
              streak={streak}
            />
            
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">How to Play</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Instructions</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Watch the pattern and current beat indicator</li>
                    <li>• Press &quot;Hit!&quot; or Space when you see ♪</li>
                    <li>• Press &quot;Rest&quot; or do nothing when you see ○</li>
                    <li>• Try to match the rhythm exactly</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Scoring</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Correct hits: 10 + streak bonus points</li>
                    <li>• Wrong hits reset your streak</li>
                    <li>• Higher accuracy = better performance</li>
                    <li>• Practice makes perfect!</li>
                  </ul>
                </div>
              </div>
              
              {!gameStarted && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-800">
                    <strong>Ready to play?</strong> Select a pattern and difficulty, then hit &quot;Start Game&quot; to begin!
                  </p>
                </div>
              )}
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