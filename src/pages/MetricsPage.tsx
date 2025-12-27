import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Users, ClipboardList, Building2, Stethoscope, TrendingUp } from 'lucide-react';
const metrics = [{
  id: '1',
  label: 'Pacientes atendidos',
  value: '8',
  icon: Users,
  color: 'bg-blue-100 text-blue-600'
}, {
  id: '2',
  label: 'Prestaciones realizadas',
  value: '15',
  icon: ClipboardList,
  color: 'bg-green-100 text-green-600'
}, {
  id: '3',
  label: 'Unidades activas',
  value: '3',
  icon: Building2,
  color: 'bg-purple-100 text-purple-600'
}, {
  id: '4',
  label: 'Pacientes en AVMI',
  value: '5',
  icon: Stethoscope,
  color: 'bg-orange-100 text-orange-600'
}, {
  id: '5',
  label: 'Pacientes extubados',
  value: '2',
  icon: TrendingUp,
  color: 'bg-teal-100 text-teal-600'
}];
export function MetricsPage() {
  const navigate = useNavigate();
  return <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="font-semibold text-slate-900">Métricas</h1>
            <p className="text-xs text-slate-600">Resumen de actividad</p>
          </div>
        </div>
      </header>

      <div className="p-4">
        <div className="max-w-md mx-auto space-y-3">
          {metrics.map(metric => {
          const Icon = metric.icon;
          return <div key={metric.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                <div className={`w-14 h-14 ${metric.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-slate-600 mb-1">{metric.label}</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {metric.value}
                  </p>
                </div>
              </div>;
        })}
        </div>
      </div>
    </div>;
}