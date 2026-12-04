import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X, CheckCircle2, RotateCcw, FolderCheck } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  isOpen,
  onClose,
  title = 'Garantía de Seguridad de Archivos',
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="relative z-10 w-full max-w-xl bg-[#151B28] border border-[#2D3954] rounded-2xl p-6 shadow-2xl space-y-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{title}</h3>
                <span className="text-xs text-slate-400 font-mono block">
                  Protección a Nivel de Sistema Operativo
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Points */}
          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#0E121B] rounded-xl border border-white/10 flex items-start space-x-3.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-xs">1. Cero borrado accidental</h4>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                  Easy Organizer no elimina archivos durante la organización. Solo traslada de forma atómica archivos a carpetas destino o bibliotecas oficiales.
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#0E121B] rounded-xl border border-white/10 flex items-start space-x-3.5">
              <RotateCcw className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-xs">2. Reversibilidad garantizada (Undo)</h4>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                  Cada lote de organización genera un registro de transacciones que puedes revertir íntegramente desde la pestaña <strong>Historial</strong> en 1 clic.
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#0E121B] rounded-xl border border-white/10 flex items-start space-x-3.5">
              <FolderCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-xs">3. Subcarpetas preexistentes intactas</h4>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                  El motor solo clasifica archivos sueltos en la raíz de cada carpeta. Cualquier directorio que hayas creado previamente nunca es alterado.
                </p>
              </div>
            </div>
          </div>

          {/* Action */}
          <button
            onClick={onClose}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-900/30 transition-colors"
          >
            Entendido
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
