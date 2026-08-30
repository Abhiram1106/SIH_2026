import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import FieldReport from './pages/FieldReport';
import BacktestView from './pages/BacktestView';
import AdminSettings from './pages/AdminSettings';
import { apiService } from './services/api';
import { translations } from './i18n/translations';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [lang, setLang] = useState('en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [districts, setDistricts] = useState([
    { id: "Aizawl", name: "Aizawl", state: "Mizoram" },
    { id: "Kohima", name: "Kohima", state: "Nagaland" },
    { id: "Gangtok", name: "Gangtok", state: "Sikkim" },
    { id: "Shillong", name: "Shillong", state: "Meghalaya" },
    { id: "Silchar", name: "Silchar", state: "Assam" },
    { id: "Tawang", name: "Tawang", state: "Arunachal" },
    { id: "Imphal", name: "Imphal", state: "Manipur" },
    { id: "Agartala", name: "Agartala", state: "Tripura" }
  ]);
  const [selectedDistrict, setSelectedDistrict] = useState('Aizawl');
  const [crisisData, setCrisisData] = useState(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const loadDistricts = async () => {
      try {
        const res = await apiService.getDistricts();
        if (res.data?.districts?.length > 0) {
          setDistricts(res.data.districts);
        }
      } catch (err) {
        console.error("Districts load fallback:", err);
      }
    };
    loadDistricts();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleTriggerCrisis = async () => {
    try {
      if (soundEnabled) {
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(650, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.8);
          osc.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.8);
        } catch (e) {}
      }

      const res = await apiService.triggerCycloneCrisis();
      setCrisisData(res.data);
      setShowCrisisModal(true);
    } catch (err) {
      console.error("Crisis trigger error:", err);
    }
  };

  const t = translations[lang] || translations.en;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={lang}
        setLang={setLang}
        t={t}
        isOnline={isOnline}
        districts={districts}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={setSelectedDistrict}
        onTriggerCrisis={handleTriggerCrisis}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <Dashboard 
            t={t} 
            selectedDistrict={selectedDistrict}
            crisisData={crisisData}
            showCrisisModal={showCrisisModal}
            setShowCrisisModal={setShowCrisisModal}
            soundEnabled={soundEnabled}
          />
        )}
        {activeTab === 'reporting' && <FieldReport t={t} isOnline={isOnline} />}
        {activeTab === 'backtest' && <BacktestView t={t} />}
        {activeTab === 'admin' && <AdminSettings t={t} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/80 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span>Smart India Hackathon 2026 &mdash; Problem Statement <strong className="text-sky-400">SIH26002</strong> (MDoNER)</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            D-Wave Ocean SDK &bull; Infinite Slope FoS &bull; Mathew I-D Curves &bull; Leaflet &bull; Node.js
          </span>
        </div>
      </footer>
    </div>
  );
}
