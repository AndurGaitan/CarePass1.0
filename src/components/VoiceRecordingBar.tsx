import React from 'react';
import { Mic } from 'lucide-react';
interface VoiceRecordingBarProps {
  isListening: boolean;
  isProcessing?: boolean;
}
export function VoiceRecordingBar({
  isListening,
  isProcessing
}: VoiceRecordingBarProps) {
  if (!isListening && !isProcessing) return null;
  return <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="relative">
          <Mic className="w-5 h-5" />
          {isListening && <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-pulse"></span>}
        </div>
        <div className="flex-1">
          {isProcessing ? <p className="text-sm font-medium">Procesando dictado...</p> : <>
              <p className="text-sm font-medium">
                Escuchando — dictá el pase con normalidad
              </p>
              <p className="text-xs opacity-90">Podés hablar cama por cama</p>
            </>}
        </div>
        {isListening && <div className="flex gap-1">
            <span className="w-1 h-4 bg-white rounded-full animate-pulse" style={{
          animationDelay: '0ms'
        }}></span>
            <span className="w-1 h-4 bg-white rounded-full animate-pulse" style={{
          animationDelay: '150ms'
        }}></span>
            <span className="w-1 h-4 bg-white rounded-full animate-pulse" style={{
          animationDelay: '300ms'
        }}></span>
          </div>}
      </div>
    </div>;
}