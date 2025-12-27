import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Sparkles, Copy, Check, Info } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Layout } from '../components/Layout';
import { DemoNotice } from '../components/DemoNotice';
import { VoiceRecordingBar } from '../components/VoiceRecordingBar';
import { VoiceMicButton } from '../components/VoiceMicButton';
import { SavedHandoffNotice } from '../components/SavedHandoffNotice';
import { Footer } from '../components/Footer';
import { processUnitHandoff, Warning } from '../services/aiClient';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { storage } from '../services/storage';
import { analytics } from '../services/analytics';
const roleLabels = {
  medico: 'Médico',
  enfermeria: 'Enfermería',
  kinesiologia: 'Kinesiología'
};
const roleGuidance = {
  medico: 'Enfócate en diagnóstico, evolución, soporte hemodinámico y plan del día.',
  enfermeria: 'Registra controles, cuidados de enfermería, medicación administrada y observaciones del turno.',
  kinesiologia: 'Registra modo de ventilación, parámetros respiratorios, movilidad, secreciones y plan kinésico.'
};
export function VoicePassPage() {
  const location = useLocation();
  const {
    unitId
  } = useParams();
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
  const [timeSinceLastSave, setTimeSinceLastSave] = useState<string | null>(null);
  const institutionName = location.state?.institutionName || 'Institución';
  const unitName = location.state?.unitName || 'Unidad';
  const voiceStartTimeRef = useRef<Date | null>(null);
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error
  } = useSpeechToText();
  // Track page view
  useEffect(() => {
    analytics.trackPageView('voice_pass');
  }, []);
  // Load saved handoff on mount
  useEffect(() => {
    if (!unitId) return;
    const saved = storage.loadHandoff(unitId);
    if (saved && saved.role === role) {
      setHandoffText(saved.handoffText);
      setImprovedPass(saved.improvedPass);
      setClinicalNote(saved.clinicalNote);
      setWhatsappNote(saved.whatsappNote);
      setProcessed(true);
      const time = storage.getTimeSinceLastSave(unitId);
      setTimeSinceLastSave(time);
    }
  }, [unitId, role]);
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
    if (!handoffText.trim() || !role || !unitId) return;
    // Track AI process
    analytics.trackAIProcess(handoffText.length, role);
    setIsProcessing(true);
    setWarnings([]);
    try {
      const result = await processUnitHandoff(handoffText, role);
      setImprovedPass(result.improvedUnitPass);
      setClinicalNote(result.clinicalNote);
      setWhatsappNote(result.whatsappNote);
      setWarnings(result.warnings);
      setProcessed(true);
      // Save to local storage
      storage.saveHandoff(unitId, {
        unitId,
        unitName,
        handoffText,
        improvedPass: result.improvedUnitPass,
        clinicalNote: result.clinicalNote,
        whatsappNote: result.whatsappNote,
        role
      });
      const time = storage.getTimeSinceLastSave(unitId);
      setTimeSinceLastSave(time);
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
      // Track copy action
      analytics.trackCopy('hce');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };
  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappNote);
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 2000);
      // Track copy action
      analytics.trackCopy('whatsapp');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };
  const toggleVoiceInput = () => {
    if (isListening) {
      stopListening();
      // Track voice stop with duration
      if (voiceStartTimeRef.current) {
        const duration = (new Date().getTime() - voiceStartTimeRef.current.getTime()) / 1000;
        analytics.trackVoiceStop(duration);
        voiceStartTimeRef.current = null;
      }
    } else {
      startListening();
      voiceStartTimeRef.current = new Date();
      // Track voice start
      analytics.trackVoiceStart();
    }
  };
  const handleClearSaved = () => {
    if (!unitId) return;
    if (confirm('¿Estás seguro de que querés limpiar el pase guardado?')) {
      storage.clearHandoff(unitId);
      setHandoffText('');
      setImprovedPass('');
      setClinicalNote('');
      setWhatsappNote('');
      setWarnings([]);
      setProcessed(false);
      setTimeSinceLastSave(null);
    }
  };
  return <>
      {/* Barra superior de estado de grabación */}
      <VoiceRecordingBar isListening={isListening} isProcessing={false} />

      <div className={isListening ? 'pt-16' : ''}>
        <Layout title={`${unitName} - Pase clínico`} subtitle={`${institutionName} · ${userName} · ${role && roleLabels[role]}`} showBack>
          <div className="space-y-4">
            {/* Breadcrumb progress */}
            <p className="text-xs text-slate-500 text-center">
              Paso 4 de 4: Pase de unidad
            </p>

            <DemoNotice message="Dicta o escribe el pase de la unidad. La IA lo estructurará por bloques clínicos y generará versiones para HCE y WhatsApp." />

            {/* Role-specific guidance */}
            {role && <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                <p className="text-sm text-blue-900">
                  <strong>Guía para {roleLabels[role]}:</strong>{' '}
                  {roleGuidance[role]}
                </p>
              </div>}

            {/* Saved handoff notice */}
            {timeSinceLastSave && <SavedHandoffNotice timeSinceLastSave={timeSinceLastSave} onClear={handleClearSaved} />}

            {/* Error de reconocimiento de voz */}
            {error && <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-sm text-amber-900">{error}</p>
              </div>}

            {/* Sin soporte de voz */}
            {!isSupported && <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                <p className="text-sm text-blue-900">
                  El dictado por voz no está disponible en este navegador. Podés
                  escribir el texto manualmente.
                </p>
              </div>}

            {/* Input de pase con botón de micrófono */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-slate-900">
                  Pase de unidad
                </label>
                {isSupported && <VoiceMicButton isListening={isListening} onClick={toggleVoiceInput} disabled={isProcessing} />}
              </div>

              <textarea value={handoffText} onChange={e => setHandoffText(e.target.value)} placeholder="Ejemplo: Cama 1 - Pérez, shock séptico, VM PSV 12/5, FiO2 40%, noradrenalina 0.2..." className="w-full h-40 p-3 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" disabled={isListening} />

              {/* Mensaje de estado */}
              {isListening && <p className="text-xs text-blue-600 mt-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
                  Estamos escuchando tu pase — podés dictar cama por cama
                </p>}
            </div>

            {/* Botón de procesar */}
            <button onClick={handleProcess} disabled={!handoffText.trim() || isProcessing || isListening} className={`w-full rounded-xl py-3 font-semibold flex items-center justify-center gap-2 transition-colors ${!handoffText.trim() || isProcessing || isListening ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
              <Sparkles className="w-5 h-5" />
              {isProcessing ? 'Procesando el pase...' : 'Procesar pase con IA'}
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
                  Estas son sugerencias opcionales. Podés copiar los resultados
                  de todas formas.
                </p>
              </div>}

            {/* Processed outputs */}
            {processed && <>
                {/* Improved pass */}
                <div className="bg-white rounded-xl shadow-sm p-4">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    Pase estructurado por bloques clínicos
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
                          Copiar para HCE
                        </>}
                    </button>
                  </div>
                  <textarea value={clinicalNote} readOnly className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
                  <p className="text-xs text-slate-600 mt-2">
                    Copiado. Podés pegarlo en la Historia Clínica oficial.
                  </p>
                </div>

                {/* WhatsApp note */}
                <div className="bg-white rounded-xl shadow-sm p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Para WhatsApp / Grupo de guardia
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
                  <textarea value={whatsappNote} readOnly className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none" />
                  <p className="text-xs text-slate-600 mt-2">
                    Copiado. Podés pegarlo en tu grupo de guardia.
                  </p>
                </div>
              </>}

            <Footer />
          </div>
        </Layout>
      </div>
    </>;
}