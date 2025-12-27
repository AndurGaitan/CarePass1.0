import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, Copy, Mic, MicOff, Check, Info } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Layout } from '../components/Layout';
import { DemoNotice } from '../components/DemoNotice';
import { processUnitHandoff } from '../services/aiClient';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { Warning } from '../types';
const roleLabels = {
  medico: 'Médico',
  enfermeria: 'Enfermería',
  kinesiologia: 'Kinesiología'
};
export function VoicePassPage() {
  const location = useLocation();
  const {
    userName,
    role
  } = useUser();
  const [handoffText, setHandoffText] = useState('');
  const [improvedPass, setImprovedPass] = useState('');
  const [clinicalNote, setClinicalNote] = useState('');
  const [whatsappNote, setWhatsappNote] = useState('');
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [copiedClinical, setCopiedClinical] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const institutionName = location.state?.institutionName || 'Institución';
  const unitName = location.state?.unitName || 'Unidad';
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error
  } = useSpeechToText();
  // Append transcript to handoff text
  useEffect(() => {
    if (transcript) {
      setHandoffText(prev => {
        const newText = prev ? `${prev} ${transcript}` : transcript;
        return newText;
      });
      resetTranscript();
    }
  }, [transcript, resetTranscript]);
  const handleProcess = async () => {
    if (!handoffText.trim() || !role) return;
    setIsProcessing(true);
    setWarnings([]);
    try {
      const result = await processUnitHandoff(handoffText, role);
      setImprovedPass(result.improvedUnitPass);
      setClinicalNote(result.clinicalNote);
      setWhatsappNote(result.whatsappNote);
      setWarnings(result.warnings);
      setProcessed(true);
    } catch (error) {
      console.error('Error processing handoff:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  const handleCopyClinical = async () => {
    try {
      await navigator.clipboard.writeText(clinicalNote);
      setCopiedClinical(true);
      setTimeout(() => setCopiedClinical(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };
  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappNote);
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
  return <Layout title={`${unitName} - Pase clínico`} subtitle={`${institutionName} · ${userName} · ${role && roleLabels[role]}`} showBack>
      <div className="space-y-4">
        <DemoNotice message="Dicta o escribe el pase de la unidad. La IA lo estructurará y generará versiones para HCE y WhatsApp." />

        {/* Voice recognition error */}
        {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3">
            <p className="text-sm text-red-900">{error}</p>
          </div>}

        {/* Handoff input with voice button */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-semibold text-slate-900">
              Pase de unidad
            </label>
            {isSupported && <button type="button" onClick={toggleVoiceInput} className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`} title={isListening ? 'Detener dictado' : 'Iniciar dictado'}>
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>}
          </div>
          <textarea value={handoffText} onChange={e => setHandoffText(e.target.value)} placeholder="Ejemplo: Cama 1 - Paciente A, diagnóstico sepsis, VM PSV, noradrenalina 0.2..." className="w-full h-40 p-3 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {isListening && <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
              Escuchando...
            </p>}
          {!isSupported && <p className="text-xs text-slate-500 mt-2">
              El dictado por voz no está disponible en este navegador. Puedes
              escribir el texto manualmente.
            </p>}
        </div>

        {/* Process button */}
        <button onClick={handleProcess} disabled={!handoffText.trim() || isProcessing} className={`w-full rounded-xl py-3 font-semibold flex items-center justify-center gap-2 transition-colors ${!handoffText.trim() || isProcessing ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
          <Sparkles className="w-5 h-5" />
          {isProcessing ? 'Procesando con IA...' : 'Procesar con IA'}
        </button>

        {/* Warnings - Non-blocking suggestions */}
        {processed && warnings.length > 0 && <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div className="flex items-start gap-2 mb-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-blue-900 mb-2">
                  Sugerencias de mejora
                </h3>
                <ul className="space-y-1.5">
                  {warnings.map((warning, index) => <li key={index} className="text-sm text-blue-800">
                      {warning.message}
                    </li>)}
                </ul>
              </div>
            </div>
            <p className="text-xs text-blue-700 mt-2">
              Estas son sugerencias opcionales. Puedes copiar los resultados de
              todas formas.
            </p>
          </div>}

        {/* Processed outputs */}
        {processed && <>
            {/* Improved pass */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Pase estructurado
              </h3>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 max-h-60 overflow-y-auto">
                <pre className="text-sm text-slate-900 whitespace-pre-wrap font-sans">
                  {improvedPass}
                </pre>
              </div>
            </div>

            {/* Clinical note (HCE) */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Para Historia Clínica (HCE)
                </h3>
                <button onClick={handleCopyClinical} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
                  {copiedClinical ? <>
                      <Check className="w-4 h-4" />
                      Copiado ✅
                    </> : <>
                      <Copy className="w-4 h-4" />
                      Copiar
                    </>}
                </button>
              </div>
              <textarea value={clinicalNote} readOnly className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
            </div>

            {/* WhatsApp note */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Para WhatsApp
                </h3>
                <button onClick={handleCopyWhatsapp} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
                  {copiedWhatsapp ? <>
                      <Check className="w-4 h-4" />
                      Copiado ✅
                    </> : <>
                      <Copy className="w-4 h-4" />
                      Copiar
                    </>}
                </button>
              </div>
              <textarea value={whatsappNote} readOnly className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
            </div>
          </>}
      </div>
    </Layout>;
}