import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Layout } from '../components/Layout';
import { DemoNotice } from '../components/DemoNotice';
import { Institution } from '../types';
const demoInstitutions: Institution[] = [{
  id: '1',
  name: 'Hospital Demo'
}, {
  id: '2',
  name: 'Clínica Central'
}];
const roleLabels = {
  medico: 'Médico',
  enfermeria: 'Enfermería',
  kinesiologia: 'Kinesiología'
};
export function InstitutionsPage() {
  const navigate = useNavigate();
  const {
    userName,
    role
  } = useUser();
  return <Layout title="CarePass" subtitle={`${userName} · ${role && roleLabels[role]}`}>
      <div className="space-y-4">
        <p className="text-xs text-slate-500 text-center">
          Paso 3 de 4: Selección de institución
        </p>

        <DemoNotice message="Selecciona una institución para comenzar. Los datos son de ejemplo para la demo." />

        <div className="space-y-3">
          {demoInstitutions.map(institution => <button key={institution.id} onClick={() => navigate(`/institutions/${institution.id}/units`, {
          state: {
            institutionName: institution.name
          }
        })} className="w-full bg-white rounded-xl shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-slate-900">
                  {institution.name}
                </h3>
                <p className="text-xs text-slate-600">Ir a unidades →</p>
              </div>
            </button>)}
        </div>
      </div>
    </Layout>;
}