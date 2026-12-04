import React, { useState, useEffect } from 'react';
import {
  Monitor,
  FolderTree,
  Globe,
  Copy,
  Check,
  Cpu,
} from 'lucide-react';
import { tauriBridge, AppConfig, SystemPaths } from '../services/tauriBridge';
import { setLanguage, getCurrentLanguage, LanguageCode } from '../i18n';

interface SettingsViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast }) => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [hwid, setHwid] = useState<string>('');
  const [copiedHwid, setCopiedHwid] = useState<boolean>(false);
  const [currentLang, setCurrentLangState] = useState<LanguageCode>(getCurrentLanguage());

  useEffect(() => {
    tauriBridge.loadConfig().then(setConfig).catch(console.error);
    tauriBridge.getHardwareId().then(setHwid).catch(console.error);
  }, []);

  const handleToggleBool = (key: keyof AppConfig) => {
    if (!config) return;
    const updated = { ...config, [key]: !config[key] };
    setConfig(updated);
    tauriBridge.saveConfig(updated);
    if (key === 'autostart') {
      tauriBridge.setAutostart(updated.autostart as boolean);
    }
    onShowToast('Preferencia actualizada.', 'info');
  };

  const handleChangeDestinationMode = (mode: string) => {
    if (!config) return;
    const updated = { ...config, destination_mode: mode };
    setConfig(updated);
    tauriBridge.saveConfig(updated);
    onShowToast(
      `Modo de destino: ${mode === 'system_folders' ? 'Bibliotecas de Windows' : 'Subcarpetas Locales'}`,
      'info'
    );
  };

  const handleChangeLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    setCurrentLangState(lang);
    onShowToast(`Idioma seleccionado: ${lang.toUpperCase()}`, 'info');
  };

  const handleCopyHwid = () => {
    if (!hwid) return;
    navigator.clipboard.writeText(hwid);
    setCopiedHwid(true);
    onShowToast('HWID copiado al portapapeles.', 'success');
    setTimeout(() => setCopiedHwid(false), 2000);
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center h-48 text-xs text-slate-400 font-mono">
        Cargando ajustes...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl pb-10 select-none">
      {/* Destination Mode Segmented Selector */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-xl font-black text-white tracking-tight">
            Modo de Destino de Archivos
          </h3>
          <p className="text-sm text-slate-300 font-normal">
            Define la ubicación a donde se moverán los archivos clasificados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => handleChangeDestinationMode('system_folders')}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              config.destination_mode === 'system_folders'
                ? 'bg-[#1E273D] border-blue-500 text-white shadow-lg'
                : 'bg-[#0E121C] border-white/10 text-slate-400 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <Monitor className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-white">Bibliotecas de Windows</span>
              </div>
              {config.destination_mode === 'system_folders' && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              )}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Mueve Documentos a Mis Documentos, Imágenes a Mis Imágenes, etc.
            </p>
          </div>

          <div
            onClick={() => handleChangeDestinationMode('local_subfolders')}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              config.destination_mode === 'local_subfolders'
                ? 'bg-[#1E273D] border-blue-500 text-white shadow-lg'
                : 'bg-[#0E121C] border-white/10 text-slate-400 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                  <FolderTree className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-white">Subcarpetas Locales</span>
              </div>
              {config.destination_mode === 'local_subfolders' && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              )}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Crea subcarpetas de categorías dentro del mismo directorio analizado.
            </p>
          </div>
        </div>
      </div>

      {/* System Preferences Switches */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl space-y-3">
        <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
          Comportamiento del Sistema
        </h3>

        <div className="divide-y divide-white/10">
          <div className="py-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-white">Iniciar con Windows</div>
              <div className="text-xs text-slate-400">
                Lanza Easy Organizer en segundo plano al encender el equipo.
              </div>
            </div>
            <button
              onClick={() => handleToggleBool('autostart')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                config.autostart ? 'bg-blue-600' : 'bg-[#2A344C]'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  config.autostart ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-white">Organizar por Fecha (Año / Mes)</div>
              <div className="text-xs text-slate-400">
                Genera subcarpetas jerárquicas del tipo 2026/10 para evitar saturación de carpetas.
              </div>
            </div>
            <button
              onClick={() => handleToggleBool('organize_by_date')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                config.organize_by_date ? 'bg-blue-600' : 'bg-[#2A344C]'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  config.organize_by_date ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Language Preferences */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl space-y-3.5">
        <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center space-x-2">
          <Globe className="w-4 h-4 text-blue-400" />
          <span>Idioma de la Interfaz</span>
        </h3>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {[
            { code: 'es', label: 'Español' },
            { code: 'en', label: 'English' },
            { code: 'de', label: 'Deutsch' },
            { code: 'fr', label: 'Français' },
            { code: 'pt', label: 'Português' },
          ].map((l) => (
            <button
              key={l.code}
              onClick={() => handleChangeLanguage(l.code as LanguageCode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentLang === l.code
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-[#101420] text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hardware Identity & Security */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl space-y-3">
        <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span>Identificador de Dispositivo (HWID)</span>
        </h3>

        <div className="p-4 bg-[#0E121B] rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] text-slate-500 font-mono">GUID de Hardware del Equipo:</span>
            <div className="text-xs font-mono font-bold text-slate-200 truncate">
              {hwid || 'Consultando HWID...'}
            </div>
          </div>

          <button
            onClick={handleCopyHwid}
            className="px-4 py-2 bg-[#1E273D] hover:bg-[#283452] text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-white/10 flex items-center space-x-2 transition-colors shrink-0 self-start sm:self-auto shadow-md"
          >
            {copiedHwid ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedHwid ? 'Copiado' : 'Copiar HWID'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
