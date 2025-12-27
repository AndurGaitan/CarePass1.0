import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PatientCard } from './PatientCard';
import { useUser } from '../context/UserContext';
// Mock patients with role-specific summaries
const mockPatientsByRole = {
  medico: [{
    id: '1',
    bed: 'Cama 1',
    name: 'Rodríguez',
    summary: 'Neumonía bilateral · VM AC/VC · Norad 0.1'
  }, {
    id: '2',
    bed: 'Cama 3',
    name: 'García',
    summary: 'Shock séptico · VM PSV · Norad 0.2'
  }, {
    id: '3',
    bed: 'Cama 5',
    name: 'Martínez',
    summary: 'Postoperatorio · Hemodinámicamente estable'
  }, {
    id: '4',
    bed: 'Cama 7',
    name: 'López',
    summary: 'SDRA · Prono · VM PC · Norad 0.15'
  }],
  enfermeria: [{
    id: '1',
    bed: 'Cama 1',
    name: 'Rodríguez',
    summary: 'Balance +800 · Bombas · Curaciones c/8h'
  }, {
    id: '2',
    bed: 'Cama 3',
    name: 'García',
    summary: 'Balance +1200 · Bombas · Alarmas frecuentes'
  }, {
    id: '3',
    bed: 'Cama 5',
    name: 'Martínez',
    summary: 'Controles estables · Medicación oral'
  }, {
    id: '4',
    bed: 'Cama 7',
    name: 'López',
    summary: 'Prono · Cuidados especiales · Bombas múltiples'
  }],
  kinesiologia: [{
    id: '1',
    bed: 'Cama 1',
    name: 'Rodríguez',
    summary: 'VM AC/VC · PEEP 10 · Secreciones abundantes'
  }, {
    id: '2',
    bed: 'Cama 3',
    name: 'García',
    summary: 'VM PSV · PEEP 8 · Movilización al borde de cama'
  }, {
    id: '3',
    bed: 'Cama 5',
    name: 'Martínez',
    summary: 'Respiración espontánea · Deambulación asistida'
  }, {
    id: '4',
    bed: 'Cama 7',
    name: 'López',
    summary: 'VM PC · Prono · PEEP 12 · Aspiración frecuente'
  }]
};
export function PatientsTab() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    role
  } = useUser();
  const patients = role ? mockPatientsByRole[role] : mockPatientsByRole.medico;
  const handleQuickEntry = (patient: {
    bed: string;
    name: string;
  }) => {
    navigate(`${location.pathname}/patient/quick-entry`, {
      state: {
        ...location.state,
        patient
      }
    });
  };
  return <div className="relative pb-20">
      <div className="space-y-3">
        {patients.map(patient => <PatientCard key={patient.id} bed={patient.bed} name={patient.name} summary={patient.summary} onClick={() => handleQuickEntry({
        bed: patient.bed,
        name: patient.name
      })} />)}
      </div>

      <button onClick={() => handleQuickEntry({
      bed: 'Cama 3',
      name: 'García'
    })} className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full shadow-lg p-4 flex items-center gap-2 hover:bg-blue-700 transition-colors">
        <Plus className="w-6 h-6" />
        <span className="font-semibold pr-2">Registro rápido</span>
      </button>
    </div>;
}