import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Download,
  FileText,
  Monitor,
  Image as ImageIcon,
  Video,
  Music,
  Eye,
  Play,
  RefreshCw,
  FolderOpen,
  ArrowRight,
  FolderPlus,
  X,
  FileSpreadsheet,
  Check,
  ShieldCheck,
  CheckCircle2,
  FolderSync,
} from 'lucide-react';
import { tauriBridge, SystemPaths, PreviewResult } from '../services/tauriBridge';

interface DashboardViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onShowToast }) => {
  const [paths, setPaths] = useState<SystemPaths | null>(null);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [previewFilter, setPreviewFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(false);
  const [executing, setExecuting] = useState<boolean>(false);
  const [activeFolderScanning, setActiveFolderScanning] = useState<string | null>(null);
  const [customFolder, setCustomFolder] = useState<string | null>(null);
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);
  const [togglingMonitor, setTogglingMonitor] = useState<boolean>(false);

  useEffect(() => {
    tauriBridge.getSystemPaths().then(setPaths).catch(console.error);
    tauriBridge.isMonitorRunning().then(setIsMonitoring).catch(console.error);

    let unlistenFn: (() => void) | undefined;
    tauriBridge.listenMonitorActivity((payload) => {
      const { count, filename, destination } = payload;
      if (count === 1 && filename) {
        onShowToast(`Se organizó "${filename}"${destination ? ` en ${destination}` : ''}.`, 'success');
      } else if (count > 1) {
        onShowToast(`Se organizaron ${count} archivos de Descargas.`, 'success');
      }
    }).then((unlisten) => {
      unlistenFn = unlisten;
    }).catch(console.error);

    const interval = setInterval(() => {
      tauriBridge.isMonitorRunning().then(setIsMonitoring).catch(console.error);
    }, 3000);

    return () => {
      clearInterval(interval);
      if (unlistenFn) unlistenFn();
    };
  }, []);

  const handleToggleMonitor = async () => {
    setTogglingMonitor(true);
    try {
      if (isMonitoring) {
        await tauriBridge.stopMonitor();
        setIsMonitoring(false);
        onShowToast('Monitoreo en tiempo real pausado.', 'info');
      } else {
        await tauriBridge.startMonitor();
        setIsMonitoring(true);
        onShowToast('Monitoreo activado: revisión general completada, vigilando Descargas cada 15s.', 'success');
      }
    } catch (err) {
      onShowToast(`Error al cambiar estado de monitoreo: ${String(err)}`, 'error');
    } finally {
      setTogglingMonitor(false);
    }
  };

  const getFolderList = () => {
    if (!paths) return [];
    const base = [
      {
        id: 'downloads',
        name: 'Descargas',
        path: paths.downloads,
        icon: Download,
        tag: 'ZIP • EXE • PDF',
        cardBorder: 'border-blue-500/30 hover:border-blue-400',
        cardBg: 'bg-[#13192B]',
        iconBg: 'bg-blue-600 text-white',
        badgeColor: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        buttonColor: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/30',
      },
      {
        id: 'documents',
        name: 'Documentos',
        path: paths.documents,
        icon: FileText,
        tag: 'DOCX • PDF • XLSX',
        cardBorder: 'border-emerald-500/30 hover:border-emerald-400',
        cardBg: 'bg-[#121D24]',
        iconBg: 'bg-emerald-600 text-white',
        badgeColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        buttonColor: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30',
      },
      {
        id: 'desktop',
        name: 'Escritorio',
        path: paths.desktop,
        icon: Monitor,
        tag: 'CAPTURAS • ACCESOS',
        cardBorder: 'border-indigo-500/30 hover:border-indigo-400',
        cardBg: 'bg-[#16182C]',
        iconBg: 'bg-indigo-600 text-white',
        badgeColor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
        buttonColor: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30',
      },
      {
        id: 'pictures',
        name: 'Imágenes',
        path: paths.pictures,
        icon: ImageIcon,
        tag: 'PNG • JPG • WEBP',
        cardBorder: 'border-rose-500/30 hover:border-rose-400',
        cardBg: 'bg-[#1C1522]',
        iconBg: 'bg-rose-600 text-white',
        badgeColor: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        buttonColor: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30',
      },
      {
        id: 'videos',
        name: 'Vídeos',
        path: paths.videos,
        icon: Video,
        tag: 'MP4 • MKV • MOV',
        cardBorder: 'border-amber-500/30 hover:border-amber-400',
        cardBg: 'bg-[#1E181D]',
        iconBg: 'bg-amber-600 text-white',
        badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        buttonColor: 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30',
      },
      {
        id: 'music',
        name: 'Música',
        path: paths.music,
        icon: Music,
        tag: 'MP3 • WAV • FLAC',
        cardBorder: 'border-cyan-500/30 hover:border-cyan-400',
        cardBg: 'bg-[#111C27]',
        iconBg: 'bg-cyan-600 text-white',
        badgeColor: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        buttonColor: 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/30',
      },
    ];

    if (customFolder) {
      base.push({
        id: 'custom',
        name: 'Carpeta Externa',
        path: customFolder,
        icon: FolderPlus,
        tag: 'DIRECTORIO PERSONAL',
        cardBorder: 'border-blue-500/40 hover:border-blue-400',
        cardBg: 'bg-[#13192B]',
        iconBg: 'bg-blue-600 text-white',
        badgeColor: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        buttonColor: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/30',
      });
    }

    return base;
  };

  const handlePickCustomFolder = async () => {
    try {
      const selected = await tauriBridge.pickFolder();
      if (selected) {
        setCustomFolder(selected);
        onShowToast(`Carpeta vinculada: ${selected}`, 'info');
      }
    } catch (err) {
      onShowToast(`No se pudo seleccionar carpeta: ${String(err)}`, 'error');
    }
  };

  const handleOrganizeSingle = async (folderName: string, folderPath: string) => {
    if (!folderPath) return;
    setActiveFolderScanning(folderName);
    setLoading(true);
    try {
      const res = await tauriBridge.scanPreview([folderPath]);
      if (res.total_files === 0) {
        onShowToast(`No hay archivos pendientes en ${folderName}.`, 'info');
      } else {
        const orgRes = await tauriBridge.executeOrganize([folderPath]);
        if (orgRes.count === 1 && orgRes.single_filename) {
          onShowToast(`Se organizó "${orgRes.single_filename}" en ${orgRes.single_destination || folderName}.`, 'success');
        } else {
          onShowToast(`Se organizaron ${orgRes.count} archivos en ${folderName}.`, 'success');
        }
        setPreview(null);
      }
    } catch (err) {
      onShowToast(`Error al organizar ${folderName}: ${String(err)}`, 'error');
    } finally {
      setLoading(false);
      setActiveFolderScanning(null);
    }
  };

  const handlePreviewSingle = async (folderName: string, folderPath: string) => {
    if (!folderPath) return;
    setActiveFolderScanning(folderName);
    setLoading(true);
    try {
      const res = await tauriBridge.scanPreview([folderPath]);
      setPreview(res);
      setPreviewFilter('all');
      if (res.total_files === 0) {
        onShowToast(`La carpeta ${folderName} ya está limpia y organizada.`, 'info');
      } else {
        onShowToast(`${res.total_files} archivos listos para organizar en ${folderName}.`, 'info');
      }
    } catch (err) {
      onShowToast(`Error al previsualizar ${folderName}: ${String(err)}`, 'error');
    } finally {
      setLoading(false);
      setActiveFolderScanning(null);
    }
  };

  const handleOrganizeAll = async () => {
    const list = getFolderList();
    const allPaths = list.map((f) => f.path).filter(Boolean);
    if (allPaths.length === 0) return;

    setExecuting(true);
    try {
      const orgRes = await tauriBridge.executeOrganize(allPaths);
      if (orgRes.count === 0) {
        onShowToast('Todo está en orden. No hay archivos pendientes por organizar.', 'info');
      } else if (orgRes.count === 1 && orgRes.single_filename) {
        onShowToast(`Se organizó "${orgRes.single_filename}" en ${orgRes.single_destination || 'su destino'}.`, 'success');
      } else {
        onShowToast(`Operación completada: se organizaron ${orgRes.count} archivos en total.`, 'success');
      }
      setPreview(null);
    } catch (err) {
      onShowToast(`Error al organizar carpetas: ${String(err)}`, 'error');
    } finally {
      setExecuting(false);
    }
  };

  const handlePreviewAll = async () => {
    const list = getFolderList();
    const allPaths = list.map((f) => f.path).filter(Boolean);
    if (allPaths.length === 0) return;

    setLoading(true);
    try {
      const res = await tauriBridge.scanPreview(allPaths);
      setPreview(res);
      setPreviewFilter('all');
      if (res.total_files === 0) {
        onShowToast('Todas las carpetas ya se encuentran ordenadas.', 'info');
      } else {
        onShowToast(`Previsualización lista: ${res.total_files} archivos pendientes.`, 'info');
      }
    } catch (err) {
      onShowToast(`Error al previsualizar: ${String(err)}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const folderList = getFolderList();

  const previewCategories = preview
    ? Array.from(new Set(preview.operations.map((op) => op.category)))
    : [];

  const filteredOperations = preview
    ? previewFilter === 'all'
      ? preview.operations
      : preview.operations.filter((op) => op.category === previewFilter)
    : [];

  return (
    <div className="space-y-6 max-w-6xl pb-10 select-none">
      {/* Focused Hero Banner */}
      <div className="bg-[#141926] border border-[#27324B] rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-black text-white tracking-tight">
              Organización de Carpetas
            </h1>
            {isMonitoring && (
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Monitoreando</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Clasifica automáticamente tus archivos sueltos en bibliotecas por tipo y extensión.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0">
          {/* General Monitor Button */}
          <button
            onClick={handleToggleMonitor}
            disabled={togglingMonitor}
            className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center space-x-2.5 transition-all border shadow-sm ${
              isMonitoring
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40 shadow-emerald-950/40'
                : 'bg-[#1C2336] hover:bg-[#252F48] text-slate-300 hover:text-white border-white/10'
            }`}
            title={
              isMonitoring
                ? 'Monitoreo en tiempo real activo. Haz clic para pausar.'
                : 'Activar monitoreo continuo en segundo plano para todas las carpetas.'
            }
          >
            <span className="relative flex h-2.5 w-2.5">
              {isMonitoring && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isMonitoring ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              ></span>
            </span>
            <span>{isMonitoring ? 'Monitoreo Activo' : 'Activar Monitoreo'}</span>
          </button>

          <button
            onClick={handlePreviewAll}
            disabled={loading || executing}
            className="px-4 py-3 bg-[#1C2336] hover:bg-[#252F48] text-slate-300 hover:text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 border border-white/10 transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
            ) : (
              <Eye className="w-4 h-4 text-blue-400" />
            )}
            <span>Previsualizar Todo</span>
          </button>

          <button
            onClick={handleOrganizeAll}
            disabled={loading || executing}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-sm flex items-center justify-center space-x-2.5 transition-all shadow-xl shadow-blue-900/40 disabled:opacity-50"
          >
            {executing ? (
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
            ) : (
              <FolderSync className="w-4 h-4 text-white" />
            )}
            <span>Organizar Todo</span>
          </button>
        </div>
      </div>

      {/* Grid of System Folders with Clear Visual Hierarchy */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {folderList.map((folder) => {
          const Icon = folder.icon;
          const isScanningThis = activeFolderScanning === folder.name;

          return (
            <div
              key={folder.id}
              className={`${folder.cardBg} border ${folder.cardBorder} rounded-2xl p-5 transition-all flex flex-col justify-between shadow-lg hover:shadow-xl space-y-4`}
            >
              <div className="space-y-3">
                {/* Header Row: Icon, Title & Formats Tag */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md ${folder.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-white truncate tracking-tight">
                        {folder.name}
                      </h3>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider border ${folder.badgeColor}`}>
                        {folder.tag}
                      </span>
                    </div>
                  </div>

                  {folder.id === 'custom' && (
                    <button
                      onClick={() => setCustomFolder(null)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                      title="Quitar carpeta"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Compact Path */}
                <div
                  className="flex items-center space-x-2 px-3 py-1.5 bg-[#0C101A] border border-white/5 rounded-lg text-xs font-mono text-slate-400 truncate"
                  title={folder.path}
                >
                  <FolderOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{folder.path}</span>
                </div>
              </div>

              {/* Action Buttons Row: Prominent Primary Organizar + Secondary Preview Icon */}
              <div className="flex items-center space-x-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => handlePreviewSingle(folder.name, folder.path)}
                  disabled={loading || executing}
                  className="w-11 h-11 rounded-xl bg-[#182032] hover:bg-[#222E46] border border-white/10 text-slate-400 hover:text-white transition-all flex items-center justify-center shrink-0 disabled:opacity-40"
                  title={`Previsualizar cambios en ${folder.name}`}
                >
                  <Eye className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOrganizeSingle(folder.name, folder.path)}
                  disabled={loading || executing}
                  className={`flex-1 h-11 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center space-x-2 disabled:opacity-40 shadow-md ${folder.buttonColor}`}
                >
                  {isScanningThis ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  <span>Organizar {folder.name}</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Custom Folder Picker Card */}
        <button
          onClick={handlePickCustomFolder}
          className="bg-[#13192B] border-2 border-dashed border-[#2B3754] hover:border-blue-400 rounded-2xl p-6 transition-all flex flex-col items-center justify-center text-center space-y-2 hover:bg-[#182036] min-h-[160px]"
        >
          <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div className="text-sm font-bold text-white">
            Examinar otra carpeta
          </div>
          <p className="text-xs text-slate-500">
            Cualquier disco duro o carpeta externa
          </p>
        </button>
      </div>

      {/* Interactive Dry Run / Preview Drawer */}
      <AnimatePresence>
        {preview && (
          <div className="bg-[#141A29] border border-blue-500/40 rounded-2xl shadow-2xl overflow-hidden mt-6">
            {/* Preview Header */}
            <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#182136]">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-300">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <span>Previsualización de Movimientos</span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold">
                      {preview.total_files} archivos
                    </span>
                  </h4>
                  <p className="text-xs text-slate-300">
                    Revisa los archivos que se moverán antes de confirmar la operación definitiva.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setPreview(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  Cerrar
                </button>
                <button
                  onClick={handleOrganizeAll}
                  disabled={executing || preview.total_files === 0}
                  className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/40 transition-colors flex items-center space-x-2 disabled:opacity-50"
                >
                  {executing ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Check className="w-4 h-4 text-white" />
                  )}
                  <span>Confirmar y Mover ({preview.total_files})</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            {previewCategories.length > 0 && (
              <div className="px-5 py-3 border-b border-white/10 flex items-center space-x-2 overflow-x-auto text-xs bg-[#111724]">
                <span className="text-xs text-slate-400 font-bold mr-1">Filtrar:</span>
                <button
                  onClick={() => setPreviewFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    previewFilter === 'all'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white bg-white/5'
                  }`}
                >
                  Todos ({preview.total_files})
                </button>
                {previewCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPreviewFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      previewFilter === cat
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white bg-white/5'
                    }`}
                  >
                    {cat} ({preview.operations.filter((op) => op.category === cat).length})
                  </button>
                ))}
              </div>
            )}

            {/* Data Table */}
            <div className="max-h-80 overflow-y-auto divide-y divide-white/5 p-2">
              {filteredOperations.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 font-medium">
                  No hay archivos en esta categoría.
                </div>
              ) : (
                filteredOperations.map((op, idx) => (
                  <div
                    key={idx}
                    className="p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 shrink-0">
                        {op.category}
                      </span>
                      <span className="font-semibold text-white truncate text-xs" title={op.filename}>
                        {op.filename}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400 shrink-0">
                      <span className="truncate max-w-[200px]" title={op.source}>
                        {op.source}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate max-w-[220px] text-emerald-300 font-bold" title={op.destination}>
                        {op.destination}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
