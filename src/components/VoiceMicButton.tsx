import React from 'react';
import { Mic, MicOff } from 'lucide-react';
interface VoiceMicButtonProps {
  isListening: boolean;
  onClick: () => void;
  disabled?: boolean;
}
export function VoiceMicButton({
  isListening,
  onClick,
  disabled
}: VoiceMicButtonProps) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`relative p-3 rounded-xl transition-all duration-300 ${isListening ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} title={isListening ? 'Detener dictado' : 'Iniciar dictado'}>
      {/* Halo animado cuando está grabando */}
      {isListening && <>
          <span className="absolute inset-0 rounded-xl bg-blue-400 opacity-20 animate-ping"></span>
          <span className="absolute inset-0 rounded-xl bg-blue-400 opacity-30 animate-pulse"></span>
        </>}

      {/* Icono */}
      <div className="relative z-10">
        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </div>
    </button>;
}