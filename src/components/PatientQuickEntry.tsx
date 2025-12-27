import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Copy, Sparkles, Mic, MicOff, Check } from 'lucide-react';
import { useUser, UserRole } from '../context/UserContext';
import { generateNotes } from '../services/aiClient';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
interface PatientQuickEntryProps {
  patient: {
    bed: string;
    name: string;
  };
}
const roleLabels = {
  medico: 'Médico',
  enfermeria: 'Enfermería',
  kinesiologia: 'Kinesiología'
};
const roleHelpText: Record<UserRole, string> = {
  medico: 'Enfócate en diagnóstico, evolución, soporte hemodinámico y plan del día.',
  enfermeria: 'Registra controles, cuidados de enfermería, medicación administrada y observaciones del turno.',
  kinesiologia: 'Registra modo de ventilación, parámetros respiratorios, movilidad, secreciones y plan kinésico.'
};
export function PatientQuickEntry({
  patient
}: PatientQuickEntryProps) {
  const navigate = useNavigate();
  const {
    userName,
    role
  } = useUser();
  const [selectedRole, setSelectedRole] = useState<'medico' | 'enfermeria' | 'kinesiologia'>(role || 'medico');
  const [evaluation, setEvaluation] = useState('');
  const [hceOutput, setHceOutput] = useState('');
  const [whatsappOutput, setWhatsappOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [copiedHce, setCopiedHce] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
    error
  } = useSpeechRecognition();
  // Append transcript to evaluation when speech recognition updates
  useEffect(() => {
    if (transcript) {
      setEvaluation(prev => prev ? `${prev} ${transcript}` : transcript);
    }
  }, [transcript]);
  const handleGenerate = async () => {
    if (!evaluation.trim()) return;
    setIsGenerating(true);
    try {
      const notes = await generateNotes(evaluation, selectedRole, patient);
      setHceOutput(notes.hce);
      setWhatsappOutput(notes.whatsapp);
      setGenerated(true);
    } catch (error) {
      console.error('Error generating notes:', error);
    } finally {
      setIsGenerating(false);
    }
  };
  const handleCopyHce = async () => {
    try {
      await navigator.clipboard.writeText(hceOutput);
      setCopiedHce(true);
      setTimeout(() => setCopiedHce(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };
  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappOutput);
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };
  const toggleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };
  return <div className="fixed inset-0 bg-slate-50 z-50 overflow-y-auto">
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex-1">
            <h1 className="font-semibold text-slate-900">Registro rápido</h1>
            <p className="text-xs text-slate-600">
              {patient.bed} – {patient.name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-600">
              {userName} · {role && roleLabels[role]}
            </p>
          </div>
        </div>
      </header>

      <div className="p-4">
        <div className="max-w-md mx-auto space-y-4">
          {/* Role-specific help text */}
          {role && <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
              <p className="text-sm text-blue-900">{roleHelpText[role]}</p>
            </div>}

          {/* Voice recognition error */}
          {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-sm text-red-900">{error}</p>
            </div>}

          {/* Role selector */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <label className="block text-sm font-semibold text-slate-900 mb-3">
              Rol
            </label>
            <div className="flex gap-2">
              {(['medico', 'enfermeria', 'kinesiologia'] as const).map(r => <button key={r} type="button" onClick={() => setSelectedRole(r)} className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${selectedRole === r ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {r === 'medico' ? 'Médico' : r === 'enfermeria' ? 'Enfermería' : 'Kinesiología'}
                </button>)}
            </div>
          </div>

          {/* Evaluation input with voice button */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-semibold text-slate-900">
                Evaluación
              </label>
              {isSupported && <button type="button" onClick={toggleVoiceInput} className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`} title={isListening ? 'Detener dictado' : 'Iniciar dictado'}>
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>}
            </div>
            <textarea value={evaluation} onChange={e => setEvaluation(e.target.value)} placeholder="Dicta o escribe aquí lo que evaluaste..." className="w-full h-40 p-3 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {isListening && <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                Escuchando...
              </p>}
            {!isSupported && <p className="text-xs text-slate-500 mt-2">
                El dictado por voz no está disponible en este navegador.
              </p>}
          </div>

          {/* Generate button */}
          <button onClick={handleGenerate} disabled={!evaluation.trim() || isGenerating} className={`w-full rounded-xl py-3 font-semibold flex items-center justify-center gap-2 transition-colors ${!evaluation.trim() || isGenerating ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
            <Sparkles className="w-5 h-5" />
            {isGenerating ? 'Generando...' : 'Generar notas con IA'}
          </button>

          {/* Generated outputs */}
          {generated && <>
              {/* HCE Card */}
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    HISTORIA CLÍNICA (HCE)
                  </h3>
                  <button onClick={handleCopyHce} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
                    {copiedHce ? <>
                        <Check className="w-4 h-4" />
                        Copiado ✅
                      </> : <>
                        <Copy className="w-4 h-4" />
                        Copiar para HCE
                      </>}
                  </button>
                </div>
                <textarea value={hceOutput} readOnly className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
              </div>

              {/* WhatsApp Card */}
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    PASE DE GUARDIA (WhatsApp)
                  </h3>
                  <button onClick={handleCopyWhatsapp} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
                    {copiedWhatsapp ? <>
                        <Check className="w-4 h-4" />
                        Copiado ✅
                      </> : <>
                        <Copy className="w-4 h-4" />
                        Copiar para WhatsApp
                      </>}
                  </button>
                </div>
                <textarea value={whatsappOutput} readOnly className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
              </div>
            </>}
        </div>
      </div>
    </div>;
}