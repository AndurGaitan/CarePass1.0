import React from 'react';
import { Mail } from 'lucide-react';

export function Footer() {
  const email = "andresgaitandev@gmail.com"; 
  const subject = encodeURIComponent("Feedback profesional — CarePass Demo (UCI)");
  const body = encodeURIComponent(
    `Hola, estoy probando la demo de CarePass.\n\n` +
    `Rol (Médico / Enfermería / Kinesiología): \n` +
    `Unidad / Servicio: \n` +
    `Experiencia general: \n` +
    `Aspectos positivos: \n` +
    `Oportunidades de mejora: \n` +
    `¿Usaste el pase por voz?: (Sí / No)\n\n` +
    `Comentarios adicionales:\n\n—\nMensaje generado desde la app demo CarePass`
  );

  const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;

  return (
    <footer className="mt-12 pt-6 border-t border-slate-200">
      <div className="max-w-2xl mx-auto px-4">
        <a
          href={mailtoLink}
          className="block bg-blue-600 hover:bg-blue-700 transition text-white rounded-xl p-4 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold">
                Enviar feedback de la demo
              </h4>
              <p className="text-xs opacity-90">
                Si estás probando esta demo como profesional de salud, tu
                opinión es muy valiosa. Tocá aquí para enviar feedback al equipo
                de desarrollo.
              </p>
            </div>
          </div>
        </a>
      </div>
    </footer>
  );
}
