import React from 'react';
import { AlertCircle } from 'lucide-react';
export function DemoDisclaimer() {
  return <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-amber-900 mb-2">
            Versión DEMO
          </h3>
          <p className="text-sm text-amber-800 mb-2">
            Esta es una versión de demostración pensada para que puedas explorar el flujo
            de pase clínico asistido por IA.
          </p>
          <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
            <li>Los datos son solo de ejemplo</li>
          </ul>
        </div>
      </div>
    </div>;
}