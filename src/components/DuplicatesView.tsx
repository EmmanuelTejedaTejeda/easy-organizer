import React, { useState, useEffect } from 'react';
import {
  Copy,
  Search,
  Trash2,
  FolderOpen,
  CheckSquare,
  Square,
  RefreshCw,
  ShieldCheck,
  FileCheck,
  Download,
  FileText,
  Monitor,
  Image as ImageIcon,
  Video,
  Music,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { tauriBridge, DuplicateGroup, SystemPaths } from '../services/tauriBridge';

interface DuplicatesViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const DuplicatesView: React.FC<DuplicatesViewProps> = ({ onShowToast }) => {
  const [scanFolder, setScanFolder] = useState<string>('');
  const [systemPaths, setSystemPaths] = useState<SystemPaths | null>(null);
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  useEffect(() => {
    tauriBridge.getSystemPaths().then((paths) => {
      setSystemPaths(paths);
      if (paths.downloads) setScanFolder(paths.downloads);
    }).catch(console.error);
  }, []);

  const handlePickFolder = async () => {
    try {
      const selected = await tauriBridge.pickFolder();
      if (selected) {
        setScanFolder(selected);
      }
    } catch (err) {
      onShowToast(`Error al seleccionar carpeta: ${String(err)}`, 'error');
    }
  };

  const handleScan = async () => {
    if (!scanFolder.trim()) {
      onShowToast('Selecciona o escribe una ruta para analizar duplicados.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await tauriBridge.scanDuplicates(scanFolder.trim());
      setGroups(res);
      setSelectedPaths(new Set());
      if (res.length === 0) {
        onShowToast('No se encontraron copias duplicadas en esta carpeta.', 'info');
      } else {
        onShowToast(`Análisis completado: ${res.length} grupos de duplicados detectados.`, 'success');
      }
    } catch (err) {
      onShowToast(`Error al escanear duplicados: ${String(err)}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectPath = (path: string) => {
    const next = new Set(selectedPaths);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    setSelectedPaths(next);
  };

  const handleAutoSelectDuplicates = () => {
    const next = new Set<string>();
    groups.forEach((g) => {
      g.paths.slice(1).forEach((p) => next.add(p));
    });
    setSelectedPaths(next);
    onShowToast(`${next.size} copias marcadas (el original se mantiene protegido).`, 'info');
  };

  const handleSelectAll = () => {
    const next = new Set<string>();
    groups.forEach((g) => {
      g.paths.forEach((p) => next.add(p));
    });
    setSelectedPaths(next);
  };

  const handleDeselectAll = () => {
    setSelectedPaths(new Set());
  };

  const handleDeleteSelected = async () => {
    if (selectedPaths.size === 0) return;
    setDeleting(true);
    try {
      const count = await tauriBridge.deleteDuplicates(Array.from(selectedPaths));
      onShowToast(`Espacio recuperado: ${count} archivos enviados a la Papelera de Reciclaje.`, 'success');
      handleScan();
    } catch (err) {
      onShowToast(`Error al eliminar duplicados: ${String(err)}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const totalWastedBytes = groups.reduce((acc, g) => acc + (g.paths.length - 1) * g.size, 0);

  const quickFolders = systemPaths
    ? [
        { name: 'Descargas', path: systemPaths.downloads, icon: Download, activeClass: 'bg-blue-600 text-white' },
        { name: 'Documentos', path: systemPaths.documents, icon: FileText, activeClass: 'bg-emerald-600 text-white' },
        { name: 'Escritorio', path: systemPaths.desktop, icon: Monitor, activeClass: 'bg-indigo-600 text-white' },
        { name: 'Imágenes', path: systemPaths.pictures, icon: ImageIcon, activeClass: 'bg-rose-600 text-white' },
        { name: 'Vídeos', path: systemPaths.videos, icon: Video, activeClass: 'bg-amber-600 text-white' },
        { name: 'Música', path: systemPaths.music, icon: Music, activeClass: 'bg-cyan-600 text-white' },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-6xl pb-10 select-none">
      {/* Focused Hero Banner */}
      <div className="bg-[#171424] border border-[#34294E] rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white tracking-tight">
              Archivos Duplicados
            </h2>
            <p className="text-xs text-slate-400">
              Localiza archivos 100% idénticos por hash MD5 y recupera espacio en disco.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-xl shrink-0 self-start sm:self-auto shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Papelera Protegida</span>
          </div>
        </div>

        {/* Quick System Folder Chips */}
        {quickFolders.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pt-1 text-xs">
            {quickFolders.map((qf) => {
              const Icon = qf.icon;
              const isSelected = scanFolder === qf.path;
              return (
                <button
                  key={qf.name}
                  onClick={() => setScanFolder(qf.path)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all shrink-0 border ${
                    isSelected
                      ? `${qf.activeClass} border-transparent shadow-md`
                      : 'bg-[#1F1A2F] hover:bg-[#28223D] text-slate-300 border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{qf.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Path Input + Native Browse Button + Scan Action */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="flex-1 flex items-center bg-[#100D1C] border border-[#34294E] focus-within:border-rose-400 rounded-xl px-4 py-2.5 transition-colors shadow-inner">
            <input
              type="text"
              value={scanFolder}
              onChange={(e) => setScanFolder(e.target.value)}
              placeholder="Ruta de la carpeta a examinar..."
              className="flex-1 bg-transparent text-xs text-white font-mono focus:outline-none placeholder-slate-500"
            />
            <button
              onClick={handlePickFolder}
              className="ml-2 px-3 py-1.5 bg-[#251D38] hover:bg-[#31274A] text-slate-200 text-xs font-bold rounded-lg border border-white/10 flex items-center space-x-1.5 transition-colors shrink-0"
              title="Examinar con explorador de archivos"
            >
              <FolderOpen className="w-4 h-4 text-slate-300" />
              <span>Examinar</span>
            </button>
          </div>

          <button
            onClick={handleScan}
            disabled={loading || !scanFolder.trim()}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl text-sm flex items-center justify-center space-x-2 transition-all shadow-lg shadow-rose-900/40 disabled:opacity-50 shrink-0"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Search className="w-4 h-4 text-white" />
            )}
            <span>Buscar Duplicados</span>
          </button>
        </div>
      </div>

      {/* Results Header Toolbar */}
      {groups.length > 0 && (
        <div className="bg-[#171424] border border-[#34294E] rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <span className="text-base font-black text-white">
                {groups.length} grupos detectados
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {formatSize(totalWastedBytes)} recuperables
              </span>
            </div>
            <p className="text-xs text-slate-300 font-normal">
              Marca las copias redundantes que deseas mover a la papelera.
            </p>
          </div>

          <div className="flex items-center space-x-2.5 w-full md:w-auto flex-wrap">
            <button
              onClick={handleAutoSelectDuplicates}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-900/30 transition-colors flex items-center space-x-2"
            >
              <FileCheck className="w-4 h-4 text-white" />
              <span>Auto-marcar copias</span>
            </button>

            <button
              onClick={selectedPaths.size > 0 ? handleDeselectAll : handleSelectAll}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-[#221C34] hover:bg-[#2C2442] border border-white/10 transition-colors"
            >
              {selectedPaths.size > 0 ? 'Deseleccionar' : 'Marcar todos'}
            </button>

            <button
              onClick={handleDeleteSelected}
              disabled={deleting || selectedPaths.size === 0}
              className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-900/40 transition-colors flex items-center space-x-2 disabled:opacity-40"
            >
              {deleting ? (
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Trash2 className="w-4 h-4 text-white" />
              )}
              <span>Eliminar a Papelera ({selectedPaths.size})</span>
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {groups.length === 0 && !loading && (
        <div className="bg-[#141220] border border-[#2D2342] rounded-2xl p-14 text-center text-xs text-slate-400 space-y-3 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-[#221B32] border border-white/10 flex items-center justify-center mx-auto text-slate-300 shadow-md">
            <Copy className="w-7 h-7 stroke-[1.5]" />
          </div>
          <div className="font-bold text-base text-white">Listo para buscar duplicados</div>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed font-normal">
            Selecciona una carpeta arriba o haz clic en "Examinar..." para iniciar la comparación de hashes MD5 y liberar espacio en disco.
          </p>
        </div>
      )}

      {/* Duplicate Groups List */}
      <div className="space-y-4">
        {groups.map((group) => (
          <div
            key={group.hash}
            className="bg-[#171424] border border-[#34294E] rounded-2xl p-5 space-y-4 shadow-xl"
          >
            {/* Group Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {formatSize(group.size)}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Hash MD5: <strong className="text-slate-200 font-semibold">{group.hash.slice(0, 12)}...</strong>
                </span>
              </div>
              <span className="text-xs text-white font-bold bg-[#241D34] px-3 py-1 rounded-full border border-white/5">
                {group.paths.length} copias idénticas
              </span>
            </div>

            {/* Paths in Group */}
            <div className="space-y-2">
              {group.paths.map((p, pIdx) => {
                const isOriginal = pIdx === 0;
                const isSelected = selectedPaths.has(p);

                return (
                  <div
                    key={p}
                    onClick={() => !isOriginal && toggleSelectPath(p)}
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                      isOriginal
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 cursor-default'
                        : isSelected
                        ? 'bg-rose-500/20 border-rose-500/40 text-white cursor-pointer shadow-md'
                        : 'bg-[#100D1C] border-white/10 hover:border-white/20 text-slate-200 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      {!isOriginal ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelectPath(p);
                          }}
                          className="shrink-0 text-slate-400 hover:text-white"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-rose-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black bg-emerald-500 text-black shrink-0 shadow-sm">
                          ORIGINAL
                        </span>
                      )}

                      <span className="font-mono text-xs truncate font-medium" title={p}>
                        {p}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-bold shrink-0 ml-3">
                      {isOriginal ? (
                        <span className="text-emerald-400">CONSERVAR</span>
                      ) : isSelected ? (
                        <span className="text-rose-400">A PAPELERA</span>
                      ) : (
                        <span className="text-slate-500">COPIA REPETIDA</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
