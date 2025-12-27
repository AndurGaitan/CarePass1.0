import React from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Bed } from 'lucide-react';
import { Layout } from '../components/Layout';
import { DemoNotice } from '../components/DemoNotice';
import { Unit } from '../types';
const demoUnits: Unit[] = [{
  id: '1',
  name: 'UC1',
  beds: 8
}, {
  id: '2',
  name: 'UC2',
  beds: 6
}, {
  id: '3',
  name: 'UCI',
  beds: 12
}];
export function UnitsPage() {
  const navigate = useNavigate();
  const {
    institutionId
  } = useParams();
  const location = useLocation();
  const institutionName = location.state?.institutionName || 'Institución';
  return <Layout title={institutionName} subtitle="Selecciona una unidad" showBack>
      <div className="space-y-4">
        <p className="text-xs text-slate-500 text-center">
          Paso 3 de 4: Selección de unidad
        </p>

        <DemoNotice message="Elige la unidad donde realizarás el pase clínico." />

        <div className="space-y-3">
          {demoUnits.map(unit => <button key={unit.id} onClick={() => navigate(`/units/${unit.id}/voice-pass`, {
          state: {
            institutionName,
            unitName: unit.name
          }
        })} className="w-full bg-white rounded-xl shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Bed className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-slate-900">{unit.name}</h3>
                <p className="text-sm text-slate-600">{unit.beds} camas</p>
                <p className="text-xs text-slate-600 mt-1">
                  Ir a pase de unidad →
                </p>
              </div>
            </button>)}
        </div>
      </div>
    </Layout>;
}