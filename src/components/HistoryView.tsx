import React, { useState, useEffect } from 'react';
import {
  History,
  ArrowRight,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { tauriBridge, TransactionBatch } from '../services/tauriBridge';

interface HistoryViewProps {
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onShowToast }) => {
  const [transactions, setTransactions] = useState<TransactionBatch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [revertingId, setRevertingId] = useState<string | null>(null);
  const [expandedTx, setExpandedTx] = useState<Record<string, boolean>>({});

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await tauriBridge.loadTransactions();
      setTransactions(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleUndo = async (id: string) => {
    setRevertingId(id);
    try {
      const ok = await tauriBridge.undoTransaction(id);
      if (ok) {
        onShowToast(`Lote revertido: todos los archivos regresaron a su ubicación original.`, 'success');
        fetchTransactions();
      }
    } catch (err) {
      onShowToast(`Error al deshacer lote: ${String(err)}`, 'error');
    } finally {
      setRevertingId(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedTx((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 max-w-6xl pb-10 select-none">
      {/* Header Toolbar */}
      <div className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-6 shadow-xl flex items-center justify-between gap-5">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white tracking-tight">
            Historial de Cambios
          </h3>
          <p className="text-xs text-slate-400">
            Registro de operaciones realizadas con reversión inmediata en un clic.
          </p>
        </div>

        <button
          onClick={fetchTransactions}
          disabled={loading}
          className="p-3 rounded-xl bg-[#20273B] hover:bg-[#2A344E] text-slate-200 border border-white/10 transition-colors disabled:opacity-50 shadow-md"
          title="Actualizar historial"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {transactions.length === 0 && !loading && (
        <div className="bg-[#151B28] border border-white/10 rounded-2xl p-14 text-center text-xs text-slate-400 space-y-3 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-[#20273B] border border-white/10 flex items-center justify-center mx-auto text-slate-300 shadow-md">
            <History className="w-7 h-7 stroke-[1.5]" />
          </div>
          <div className="font-bold text-base text-white">No hay transacciones registradas</div>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed font-normal">
            Los movimientos aparecerán aquí automáticamente cada vez que organices una carpeta para permitirte deshacerlos inmediatamente.
          </p>
        </div>
      )}

      {/* Transactions Feed */}
      <div className="space-y-4">
        {transactions.map((tx) => {
          const isExpanded = !!expandedTx[tx.id];
          const displayedMovements = isExpanded ? tx.movements : tx.movements.slice(0, 3);
          const hasMore = tx.movements.length > 3;

          return (
            <div
              key={tx.id}
              className="bg-[#151B28] border border-[#2C3854] rounded-2xl p-5 space-y-4 shadow-xl"
            >
              {/* Transaction Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5 text-xs">
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    {tx.id}
                  </span>
                  <span className="text-xs text-slate-300 font-mono font-semibold">
                    {tx.timestamp}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-xs text-slate-300 font-bold bg-[#20273B] px-2.5 py-0.5 rounded-full border border-white/5">
                    {tx.movements.length} archivos
                  </span>
                </div>

                <button
                  onClick={() => handleUndo(tx.id)}
                  disabled={revertingId === tx.id}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 transition-colors flex items-center space-x-2 self-start sm:self-auto disabled:opacity-40 shadow-md"
                >
                  {revertingId === tx.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4 text-amber-300" />
                  )}
                  <span>Revertir Lote</span>
                </button>
              </div>

              {/* Movement Records */}
              <div className="space-y-2">
                {displayedMovements.map((mov, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#0E121B] border border-white/10 text-xs flex flex-col md:flex-row md:items-center justify-between gap-2 font-mono"
                  >
                    <span className="font-semibold text-white truncate max-w-xs" title={mov.filename}>
                      {mov.filename}
                    </span>

                    <div className="flex items-center space-x-2.5 text-xs text-slate-400 min-w-0">
                      <span className="truncate max-w-[220px]" title={mov.source}>
                        {mov.source}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="text-emerald-300 font-bold truncate max-w-[220px]" title={mov.destination}>
                        {mov.destination}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {hasMore && (
                <button
                  onClick={() => toggleExpand(tx.id)}
                  className="w-full py-2 text-center text-xs font-mono font-semibold text-slate-400 hover:text-white transition-colors flex items-center justify-center space-x-1"
                >
                  <span>{isExpanded ? 'Mostrar menos' : `Ver los ${tx.movements.length - 3} archivos restantes...`}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
