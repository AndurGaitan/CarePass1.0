import React, { useState } from 'react';
import { useNavigate, useParams, useLocation, Routes, Route } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { PatientsTab } from '../components/PatientsTab';
import { UnitHandoffTab } from '../components/UnitHandoffTab';
import { PatientQuickEntry } from '../components/PatientQuickEntry';
type Tab = 'patients' | 'handoff';
const roleLabels = {
  medico: 'Médico',
  enfermeria: 'Enfermería',
  kinesiologia: 'Kinesiología'
};
export function UnitDashboard() {
  const navigate = useNavigate();
  const {
    unitId
  } = useParams();
  const location = useLocation();
  const {
    userName,
    role
  } = useUser();
  const [activeTab, setActiveTab] = useState<Tab>('patients');
  const institutionName = location.state?.institutionName || 'Institución';
  const unitName = location.state?.unitName || `Unidad ${unitId}`;
  // Check if we're in patient quick entry route
  const isQuickEntry = location.pathname.includes('/patient/');
  const quickEntryPatient = location.state?.patient;
  if (isQuickEntry && quickEntryPatient) {
    return <PatientQuickEntry patient={quickEntryPatient} />;
  }
  return <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto">
          <div className="p-4 flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="flex-1">
              <h1 className="font-semibold text-slate-900">{unitName}</h1>
              <p className="text-xs text-slate-600">{institutionName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-600">
                {userName} · {role && roleLabels[role]}
              </p>
            </div>
          </div>

          <div className="flex border-t border-slate-200">
            <button onClick={() => setActiveTab('patients')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'patients' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-600 hover:text-slate-900'}`}>
              Pacientes
            </button>
            <button onClick={() => setActiveTab('handoff')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'handoff' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-600 hover:text-slate-900'}`}>
              Pase de unidad
            </button>
          </div>
        </div>
      </header>

      <div className="p-4">
        <div className="max-w-md mx-auto">
          {activeTab === 'patients' ? <PatientsTab /> : <UnitHandoffTab />}
        </div>
      </div>
    </div>;
}