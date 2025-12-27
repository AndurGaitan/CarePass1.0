import { useState, useEffect, useCallback, useRef } from 'react';
interface UseSpeechToTextReturn {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isSupported: boolean;
  error: string | null;
}
export function useSpeechToText(): UseSpeechToTextReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);
  const lastResultIndexRef = useRef(0);
  const finalTranscriptRef = useRef('');
  const isSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  useEffect(() => {
    if (!isSupported) return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = false;
    recognitionInstance.lang = 'es-ES';
    recognitionInstance.maxAlternatives = 1;
    recognitionInstance.onstart = () => {
      lastResultIndexRef.current = 0;
      finalTranscriptRef.current = '';
      setError(null);
    };
    recognitionInstance.onresult = (event: any) => {
      let newTranscript = '';
      for (let i = lastResultIndexRef.current; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const transcriptPart = event.results[i][0].transcript;
          newTranscript += transcriptPart + ' ';
          lastResultIndexRef.current = i + 1;
        }
      }
      if (newTranscript) {
        finalTranscriptRef.current += newTranscript;
        setTranscript(finalTranscriptRef.current.trim());
      }
    };
    recognitionInstance.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        setError('No se detectó voz. Intenta hablar más cerca del micrófono.');
      } else if (event.error === 'not-allowed') {
        setError('Permiso de micrófono denegado. Habilita el acceso en tu navegador.');
      } else {
        setError('Error al reconocer voz. Intenta nuevamente.');
      }
      setIsListening(false);
    };
    recognitionInstance.onend = () => {
      setIsListening(false);
    };
    setRecognition(recognitionInstance);
    return () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (err) {
          // Ignore cleanup errors
        }
      }
    };
  }, [isSupported]);
  const startListening = useCallback(() => {
    if (!recognition) return;
    setError(null);
    setIsListening(true);
    try {
      recognition.start();
    } catch (err: any) {
      if (!err.message?.includes('already started')) {
        setError('No se pudo iniciar el reconocimiento de voz.');
        setIsListening(false);
      }
    }
  }, [recognition]);
  const stopListening = useCallback(() => {
    if (!recognition) return;
    try {
      recognition.stop();
    } catch (err) {
      console.error('Error stopping recognition:', err);
    }
    setIsListening(false);
  }, [recognition]);
  const resetTranscript = useCallback(() => {
    setTranscript('');
    finalTranscriptRef.current = '';
    lastResultIndexRef.current = 0;
  }, []);
  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error
  };
}