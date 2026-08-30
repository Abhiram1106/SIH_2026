import React from 'react';
import { 
  Activity, 
  MapPin, 
  AlertTriangle, 
  FileText, 
  History, 
  Settings, 
  Wifi, 
  WifiOff, 
  Globe2,
  Atom,
  Volume2,
  VolumeX,
  CloudLightning,
  ChevronDown
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  lang, 
  setLang, 
  t, 
  isOnline,
  districts = [],
  selectedDistrict,
  onSelectDistrict,
  onTriggerCrisis,
  soundEnabled,
  setSoundEnabled
}) {
  return (
    <header className="bg-slate-900/95 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-sky-500/20 border border-sky-400/30">
              <Atom className="w-6 h-6 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-lg text-white tracking-tight">SIH26002</span>
                <span className="bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                  MDoNER
                </span>
                <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[9px] px-1.5 py-0.5 rounded font-mono hidden xl:inline">
                  QUANTUM &bull; D-WAVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                AI &amp; Quantum Accessibility Intelligence Platform &bull; North Eastern Region
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>{t.nav.dashboard}</span>
            </button>

            <button
              onClick={() => setActiveTab('reporting')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'reporting'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{t.nav.fieldReport}</span>
            </button>

            <button
              onClick={() => setActiveTab('backtest')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'backtest'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>{t.nav.backtest}</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>{t.nav.admin}</span>
            </button>
          </nav>

          {/* District Switcher & Interactive Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Multi-District Switcher */}
            <div className="relative">
              <select
                value={selectedDistrict}
                onChange={(e) => onSelectDistrict(e.target.value)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-1.5 pl-3 pr-7 rounded-lg border border-slate-700 focus:outline-none focus:border-sky-500 cursor-pointer appearance-none"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    📍 {d.name} ({d.state})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
            </div>

            {/* Crisis Simulator Action Trigger */}
            <button
              onClick={onTriggerCrisis}
              className="bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg shadow-red-950 flex items-center space-x-1.5 transition-all border border-red-400/40 animate-pulse"
              title="Trigger Extreme Monsoon Cyclone Simulation"
            >
              <CloudLightning className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Crisis Mode</span>
            </button>

            {/* Emergency Siren Audio FX Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                soundEnabled 
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title={soundEnabled ? "Audio Siren Alerts Enabled" : "Audio Siren Muted"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <Globe2 className="w-3.5 h-3.5 text-sky-400" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex lg:hidden overflow-x-auto space-x-1 py-2 border-t border-slate-800 scrollbar-none">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-sky-600 text-white' : 'text-slate-300 bg-slate-800'
            }`}
          >
            {t.nav.dashboard}
          </button>
          <button
            onClick={() => setActiveTab('reporting')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'reporting' ? 'bg-sky-600 text-white' : 'text-slate-300 bg-slate-800'
            }`}
          >
            {t.nav.fieldReport}
          </button>
          <button
            onClick={() => setActiveTab('backtest')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'backtest' ? 'bg-sky-600 text-white' : 'text-slate-300 bg-slate-800'
            }`}
          >
            {t.nav.backtest}
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'admin' ? 'bg-sky-600 text-white' : 'text-slate-300 bg-slate-800'
            }`}
          >
            {t.nav.admin}
          </button>
        </div>

      </div>
    </header>
  );
}
