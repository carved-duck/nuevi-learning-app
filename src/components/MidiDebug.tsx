"use client";

import { useState, useEffect } from "react";

export default function MidiDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const info = {
      window: typeof window !== "undefined",
      navigator: typeof navigator !== "undefined",
      requestMIDIAccess: typeof navigator !== "undefined" ? !!navigator.requestMIDIAccess : false,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "unknown",
      isSecureContext: typeof window !== "undefined" ? window.isSecureContext : false,
    };
    setDebugInfo(info);
  }, []);

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <h4 className="font-semibold text-yellow-800 mb-2">MIDI Debug Info</h4>
      <pre className="text-xs text-yellow-700 overflow-auto">
        {JSON.stringify(debugInfo, null, 2)}
      </pre>
    </div>
  );
}