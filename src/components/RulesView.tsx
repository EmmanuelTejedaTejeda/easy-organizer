import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  Plus,
  Trash2,
  Search,
  Layers,
  ArrowRight,
  Sparkles,
  FolderOpen,
} from 'lucide-react';
import { tauriBridge, AppConfig } from '../services/tauriBridge';

interface RulesViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const RulesView: React.FC<RulesViewProps> = ({ onShowToast }) => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [activeTab, setActiveTab] = useState<'smart' | 'categories'>('smart');
  const [newPattern, setNewPattern] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    tauriBridge.loadConfig().then(setConfig).catch(console.error);
  }, []);

  const handleBrowseFolder = async () => {
    try {
      const selected = await tauriBridge.pickFolder();
      if (selected) {
        setNewCategory(selected);
      }
    } catch (err) {
      onShowToast(`No se pudo seleccionar carpeta: ${String(err)}`, 'error');
    }
  };

  const handleAddSmartRule = () => {
    if (!newPattern.trim() || !newCategory.trim() || !config) {
      onShowToast('Ingresa un patrón de búsqueda y la subcarpeta destino.', 'error');
      return;
    }
    const updatedRules = [...config.smart_rules, { pattern: newPattern.trim(), category: newCategory.trim() }];
    const updatedConfig = { ...config, smart_rules: updatedRules };
    setConfig(updatedConfig);
    setNewPattern('');
    setNewCategory('');
    tauriBridge.saveConfig(updatedConfig).then(() => {
      onShowToast('Regla inteligente añadida exitosamente.', 'success');
    });
  };

  const handleDeleteSmartRule = (idx: number) => {
    if (!config) return;
    const updatedRules = config.smart_rules.filter((_, i) => i !== idx);
    const updatedConfig = { ...config, smart_rules: updatedRules };
    setConfig(updatedConfig);
    tauriBridge.saveConfig(updatedConfig).then(() => {
      onShowToast('Regla eliminada.', 'info');
    });
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center h-48 text-xs text-slate-400 font-mono">
        Cargando configuración de reglas...
      </div>
    );
  }

  const filteredRules = config.smart_rules.filter(
    (r) =>
      r.pattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl pb-10 select-none">
      {/* Header Toolbar */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white tracking-tight">
            Reglas de Clasificación
          </h3>
          <p className="text-xs text-slate-400">
            Los nombres coincidentes tendrán prioridad sobre la extensión del archivo.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-[#0F131D] p-1.5 rounded-xl border border-white/10 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('smart')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'smart'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Patrones Inteligentes ({config.smart_rules.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'categories'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Extensiones Base</span>
          </button>
        </div>
      </div>

      {activeTab === 'smart' ? (
        <>
          {/* Add Rule Form */}
          <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-5 shadow-lg space-y-4">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              + Crear Nueva Regla de Clasificación
            </span>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Palabras clave en el nombre (separadas por coma):
                </label>
                <input
                  type="text"
                  value={newPattern}
                  onChange={(e) => setNewPattern(e.target.value)}
                  placeholder="ej: tarea, examen, universidad, tesis..."
                  className="w-full bg-[#0E121B] border border-white/15 focus:border-blue-400 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Carpeta de destino:
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="ej: Documentos/Universidad o ruta física"
                    className="w-full bg-[#0E121B] border border-white/15 focus:border-blue-400 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleBrowseFolder}
                    className="px-3 py-2.5 bg-[#1F2637] hover:bg-[#2C3854] text-slate-200 border border-white/15 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center space-x-1.5 shadow-sm"
                    title="Examinar carpeta en tu equipo..."
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                    <span>Examinar</span>
                  </button>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleAddSmartRule}
                  disabled={!newPattern.trim() || !newCategory.trim()}
                  className="w-full px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-blue-900/30 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4 text-white" />
                  <span>Guardar Regla</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center space-x-2.5 bg-[#151B28] border border-white/10 rounded-xl px-4 py-2 w-80 text-xs text-slate-300 shadow-sm">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar reglas creadas..."
                className="bg-transparent text-xs text-white focus:outline-none placeholder-slate-500 flex-1 font-medium"
              />
            </div>
            <span className="text-xs font-mono font-bold text-slate-400">
              {filteredRules.length} reglas activas
            </span>
          </div>

          {/* Active Rules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredRules.map((rule, idx) => (
              <div
                key={idx}
                className="bg-[#151B28] border border-white/10 hover:border-white/20 rounded-xl p-4 flex items-center justify-between text-xs transition-colors shadow-md"
              >
                <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                  {rule.pattern.split(',').map((p, pIdx) => (
                    <span
                      key={pIdx}
                      className="px-2.5 py-0.5 rounded-md font-mono font-bold text-[11px] bg-blue-500/15 text-blue-300 border border-blue-500/30"
                    >
                      "{p.trim()}"
                    </span>
                  ))}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0 mx-1" />
                  <span className="font-mono text-xs text-emerald-300 font-bold truncate max-w-[220px]" title={rule.category}>
                    {rule.category}
                  </span>
                </div>

                <button
                  onClick={() => handleDeleteSmartRule(idx)}
                  className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/15 rounded-lg transition-colors shrink-0 ml-2"
                  title="Eliminar regla"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Base Extension Categories Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(config.categories).map(([catName, extensions]) => (
            <div
              key={catName}
              className="bg-[#151B28] border border-white/10 rounded-2xl p-5 space-y-3.5 shadow-md"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-sm font-bold text-white">{catName}</span>
                <span className="text-xs font-mono font-semibold text-slate-400">
                  {extensions.length} extensiones
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {extensions.length === 0 ? (
                  <span className="text-xs text-slate-500 italic">
                    Sin extensiones fijas (archivos varios)
                  </span>
                ) : (
                  extensions.map((ext) => (
                    <span
                      key={ext}
                      className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-[#0E121B] text-slate-300 border border-white/10"
                    >
                      {ext}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
