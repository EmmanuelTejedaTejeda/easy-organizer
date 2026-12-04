import React, { useState } from 'react';
import { ShieldCheck, ChevronRight } from 'lucide-react';
import { InfoModal } from './InfoModal';

interface HeaderProps {
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({ activeTab }) => {
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState<boolean>(false);

  const titles: Record<string, string> = {
    dashboard: 'Organizador de Carpetas',
    duplicates: 'Archivos Duplicados',
    rules: 'Reglas y Categorías',
    history: 'Historial de Cambios',
    settings: 'Configuración',
  };

  const currentTitle = titles[activeTab] || titles['dashboard'];

  return (
    <>
      <header className="h-14 border-b border-[#232B3E] bg-[#121624] flex items-center justify-between px-8 shrink-0 z-10 select-none">
        <div className="flex items-center space-x-3">
          <h2 className="text-base font-bold text-white tracking-tight">
            {currentTitle}
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsSecurityModalOpen(true)}
            className="px-3 py-1.5 rounded-lg border border-[#2A344C] bg-[#1A2032] hover:bg-[#232B42] text-slate-300 hover:text-white text-xs font-semibold flex items-center space-x-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Modo Seguro</span>
          </button>
        </div>
      </header>

      <InfoModal isOpen={isSecurityModalOpen} onClose={() => setIsSecurityModalOpen(false)} />
    </>
  );
};
