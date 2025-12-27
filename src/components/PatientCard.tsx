import React from 'react';
import { ChevronRight } from 'lucide-react';
interface PatientCardProps {
  bed: string;
  name: string;
  summary: string;
  onClick: () => void;
}
export function PatientCard({
  bed,
  name,
  summary,
  onClick
}: PatientCardProps) {
  return <button onClick={onClick} className="w-full bg-white rounded-xl shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
      <div className="flex-1 text-left">
        <h3 className="font-semibold text-slate-900">
          {bed} – {name}
        </h3>
        <p className="text-sm text-slate-600 mt-1">{summary}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-slate-400" />
    </button>;
}