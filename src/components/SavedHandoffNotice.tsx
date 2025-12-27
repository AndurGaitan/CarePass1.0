import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
interface SavedHandoffNoticeProps {
  timeSinceLastSave: string;
  onClear: () => void;
}
export function SavedHandoffNotice({
  timeSinceLastSave,
  onClear
}: SavedHandoffNoticeProps) {
  return <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-green-600" />
        <p className="text-sm text-green-800">
          Pase guardado localmente {timeSinceLastSave}
        </p>
      </div>
      <button onClick={onClear} className="text-xs text-green-700 hover:text-green-900 flex items-center gap-1 transition-colors" title="Limpiar pase guardado">
        <Trash2 className="w-3 h-3" />
        Limpiar
      </button>
    </div>;
}