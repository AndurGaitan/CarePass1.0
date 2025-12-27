import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Heart, Activity } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { UserRole } from '../types';
import { DemoNotice } from '../components/DemoNotice';
import { analytics } from '../services/analytics';
const roles: {
  value: UserRole;
  label: string;
  icon: any;
  description: string;
}[] = [{
  value: 'medico',
  label: 'Médico',
  icon: Stethoscope,
  description: 'Diagnóstico y tratamiento'
}, {
  value: 'enfermeria',
  label: 'Enfermería',
  icon: Heart,
  description: 'Cuidados y monitoreo'
}, {
  value: 'kinesiologia',
  label: 'Kinesiología',
  icon: Activity,
  description: 'Rehabilitación respiratoria'
}];
export function RoleSelectionPage() {
  const navigate = useNavigate();
  const {
    setRole
  } = useUser();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const handleContinue = () => {
    if (selectedRole) {
      setRole(selectedRole);
      analytics.trackLogin(selectedRole);
      navigate('/institutions');
    }
  };
  return <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            ¿Cuál es tu rol en el equipo?
          </h1>
          <p className="text-slate-600">Selecciona tu perfil profesional</p>
        </div>

        <DemoNotice message="La app adaptará las sugerencias y prioridades según tu rol." className="mb-4" />

        <div className="space-y-3 mb-6">
          {roles.map(role => {
          const Icon = role.icon;
          return <button key={role.value} onClick={() => setSelectedRole(role.value)} className={`w-full bg-white rounded-xl shadow-sm p-5 flex items-center gap-4 transition-all ${selectedRole === role.value ? 'ring-2 ring-blue-600 shadow-md' : 'hover:shadow-md'}`}>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${selectedRole === role.value ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-slate-900">{role.label}</h3>
                  <p className="text-sm text-slate-600">{role.description}</p>
                </div>
              </button>;
        })}
        </div>

        <button onClick={handleContinue} disabled={!selectedRole} className={`w-full rounded-xl py-3 font-semibold transition-colors ${selectedRole ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
          Continuar
        </button>

        <p className="text-center text-xs text-slate-500 mt-4">
          Paso 2 de 4: Selección de rol
        </p>
      </div>
    </div>;
}