import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
interface LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}
export function Layout({
  children,
  title,
  subtitle,
  showBack = false,
  rightAction
}: LayoutProps) {
  const navigate = useNavigate();
  return <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto p-4 flex items-center gap-3">
          {showBack && <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors" aria-label="Volver">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>}
          <div className="flex-1">
            <h1 className="font-semibold text-slate-900">{title}</h1>
            {subtitle && <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>}
          </div>
          {rightAction}
        </div>
      </header>
      <main className="p-4">
        <div className="max-w-2xl mx-auto">{children}</div>
      </main>
    </div>;
}