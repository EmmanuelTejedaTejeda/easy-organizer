import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Copy,
  FolderKanban,
  History,
  Settings,
  ShieldCheck,
  FolderSync,
} from 'lucide-react';
import { tauriBridge } from '../services/tauriBridge';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: 'dashboard' | 'duplicates' | 'rules' | 'history' | 'settings') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);

  useEffect(() => {
    tauriBridge.isMonitorRunning().then(setIsMonitoring).catch(console.error);
    const interval = setInterval(() => {
      tauriBridge.isMonitorRunning().then(setIsMonitoring).catch(console.error);
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Organizador',
      icon: LayoutDashboard,
      activeAccent: 'text-blue-400',
    },
    {
      id: 'duplicates',
      label: 'Archivos Duplicados',
      icon: Copy,
      activeAccent: 'text-rose-400',
    },
    {
      id: 'rules',
      label: 'Reglas y Categorías',
      icon: FolderKanban,
      activeAccent: 'text-emerald-400',
    },
    {
      id: 'history',
      label: 'Historial de Cambios',
      icon: History,
      activeAccent: 'text-amber-400',
    },
    {
      id: 'settings',
      label: 'Configuración',
      icon: Settings,
      activeAccent: 'text-purple-400',
    },
  ];

  return (
    <aside className="w-64 bg-[#121624] border-r border-[#232B3E] flex flex-col justify-between p-4 shrink-0 select-none z-20">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center space-x-3.5 px-2 py-1.5 border-b border-[#232B3E] pb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md">
            <FolderSync className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm text-white tracking-tight truncate">
              Easy Organizer
            </h1>
            <span className="text-xs text-slate-400 font-medium block truncate">
              Organizador de Archivos
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1.5">
          <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Navegación
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id as any)}
                  className={`w-full flex items-center px-3.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1C2438] text-white border-l-[3px] border-blue-500 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-[#181D2C]'
                  }`}
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? item.activeAccent : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Security Status Box */}
      <div className="p-3 bg-[#171C2C] rounded-xl border border-[#263047] flex items-center justify-between">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {isMonitoring ? 'Monitoreo Activo' : 'Modo Seguro Activo'}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {isMonitoring ? 'Escuchando carpetas' : 'Archivos protegidos'}
            </div>
          </div>
        </div>
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
            isMonitoring ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-500'
          }`}
        ></span>
      </div>
    </aside>
  );
};
