import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { DemoNotice } from '../components/DemoNotice';
import { DemoDisclaimer } from '../components/DemoDisclaimer';
interface LoginPageProps {
  onLogin: (email: string) => void;
}
export function LoginPage({
  onLogin
}: LoginPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      onLogin(email);
      navigate('/role');
    }
  };
  return <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">CarePass</h1>
          <p className="text-slate-600">Asistente de pases clínicos UCI</p>
        </div>

        <DemoDisclaimer />

        <div className="mt-4">
          <DemoNotice message="Usa cualquier email y contraseña para ingresar a la demo." className="mb-4" />
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-900 mb-2">
              Email
            </label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="demo@hospital.com" className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-900 mb-2">
              Contraseña
            </label>
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 transition-colors">
            Ingresar a la demo
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-4">
          Paso 1 de 4: Ingreso al sistema
        </p>
      </div>
    </div>;
}