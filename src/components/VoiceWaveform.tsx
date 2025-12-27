import React, { useEffect, useState } from 'react';
interface VoiceWaveformProps {
  isListening: boolean;
}
export function VoiceWaveform({
  isListening
}: VoiceWaveformProps) {
  const [bars, setBars] = useState<number[]>([20, 40, 30, 50, 35, 45, 25, 55, 30, 40]);
  useEffect(() => {
    if (!isListening) {
      setBars([20, 20, 20, 20, 20, 20, 20, 20, 20, 20]);
      return;
    }
    const interval = setInterval(() => {
      setBars(prev => prev.map(() => Math.random() * 60 + 20));
    }, 150);
    return () => clearInterval(interval);
  }, [isListening]);
  return <div className="flex items-center justify-center gap-1 h-16 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg px-4">
      {bars.map((height, index) => <div key={index} className={`w-1 rounded-full transition-all duration-150 ${isListening ? 'bg-blue-500' : 'bg-slate-300'}`} style={{
      height: `${height}%`,
      transitionDelay: `${index * 20}ms`
    }} />)}
    </div>;
}