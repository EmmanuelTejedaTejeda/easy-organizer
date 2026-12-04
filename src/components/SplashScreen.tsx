import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderSync, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('Iniciando arquitectura de seguridad...');

  useEffect(() => {
    const steps = [
      { at: 20, text: 'Iniciando arquitectura de seguridad...' },
      { at: 45, text: 'Cargando motor de indexación Rust...' },
      { at: 75, text: 'Verificando bibliotecas y reglas atómicas...' },
      { at: 95, text: 'Inicialización completa...' },
      { at: 100, text: 'Listo' },
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 1.5);
        const matchedStep = steps.find((s) => next >= s.at && prev < s.at);
        if (matchedStep) {
          setStatusText(matchedStep.text);
        }
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onFinish();
          }, 350);
          return 100;
        }
        return next;
      });
    }, 24);

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-[#070A12] flex flex-col items-center justify-center select-none overflow-hidden"
    >
      {/* Background subtle radial depth */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-3xl pointer-events-none" />

      {/* Main Epic Centerpiece */}
      <div className="relative flex flex-col items-center z-10 space-y-8 max-w-md px-6">
        {/* Animated Icon with Orbital Rings */}
        <div className="relative flex items-center justify-center">
          {/* Outer Rotating Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="absolute w-36 h-36 rounded-full border border-blue-500/20 border-dashed"
          />

          {/* Inner Pulsing Ring */}
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-28 h-28 rounded-full border border-blue-400/30"
          />

          {/* Main Logo Core */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-b from-blue-500 to-blue-700 flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 border border-blue-300/30 z-10"
          >
            <FolderSync className="w-10 h-10" />
          </motion.div>
        </div>

        {/* Brand Titles */}
        <div className="text-center space-y-2">
          <div className="inline-block px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-blue-500/15 text-blue-300 border border-blue-500/30">
            Gold Version 2.0
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Easy Organizer
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Motor Inteligente y Transaccional de Archivos
          </p>
        </div>

        {/* Progress Bar & Status */}
        <div className="w-80 space-y-3 pt-2">
          <div className="h-2 w-full bg-[#131929] rounded-full overflow-hidden border border-white/5 p-0.5">
            <motion.div
              className="h-full bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut' }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="truncate pr-2 text-slate-300 font-medium">{statusText}</span>
            <span className="text-blue-400 font-bold">{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 flex items-center space-x-2 text-xs font-medium text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Arquitectura Segura y Reversible • Tauri v2 / Rust</span>
      </div>
    </motion.div>
  );
};
