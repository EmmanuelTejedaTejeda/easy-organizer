import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { DuplicatesView } from './components/DuplicatesView';
import { RulesView } from './components/RulesView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { Toast } from './components/Toast';
import { SplashScreen } from './components/SplashScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'duplicates' | 'rules' | 'history' | 'settings'>('dashboard');
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === '1') setActiveTab('dashboard');
      if (e.key === '2') setActiveTab('duplicates');
      if (e.key === '3') setActiveTab('rules');
      if (e.key === '4') setActiveTab('history');
      if (e.key === '5') setActiveTab('settings');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen key="splash" onFinish={() => setShowSplash(false)} />}
      </AnimatePresence>

      <div className="flex h-screen w-screen bg-[#0B0E17] text-[#F8FAFC] font-sans antialiased overflow-hidden select-none">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content Viewport */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0B0E17] relative">
          <Header activeTab={activeTab} />

          {/* View Router Body */}
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                {activeTab === 'dashboard' && <DashboardView onShowToast={showToast} />}
                {activeTab === 'duplicates' && <DuplicatesView onShowToast={showToast} />}
                {activeTab === 'rules' && <RulesView onShowToast={showToast} />}
                {activeTab === 'history' && <HistoryView onShowToast={showToast} />}
                {activeTab === 'settings' && <SettingsView onShowToast={showToast} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Floating Toast Notification */}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}
