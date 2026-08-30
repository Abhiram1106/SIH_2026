import React from 'react';
import { 
  X, 
  CloudRain, 
  Mountain, 
  History, 
  HelpCircle, 
  ShieldAlert, 
  CheckCircle2,
  Atom
} from 'lucide-react';

export default function SHAPDrawer({ segment, onClose, onTriggerQuantum, t }) {
  if (!segment) return null;

  const shap = segment.shap_attribution || {
    rainfall_pct: 35.0,
    slope_pct: 40.0,
    landslide_history_pct: 25.0
  };

  const factors = segment.risk_factors || {
    rainfall_norm: 0.2,
    slope_norm: 0.5,
    landslide_density_norm: 0.4
  };

  const riskPct = (segment.current_risk_score * 100).toFixed(1);
  const isFlagged = segment.is_flagged || segment.current_risk_score >= 0.70;

  return (
    <div className="bg-slate-800/95 backdrop-blur border border-slate-700 rounded-xl p-5 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-700 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${isFlagged ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
            <h3 className="font-bold text-base text-white">{segment.name}</h3>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            ID: {segment.osm_way_id} | Class: {segment.road_class?.toUpperCase()} | District: {segment.district}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Score Banner */}
      <div className={`p-4 rounded-lg border flex items-center justify-between ${
        isFlagged 
          ? 'bg-red-950/40 border-red-800/60 text-red-200' 
          : 'bg-slate-900/60 border-slate-700 text-slate-200'
      }`}>
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400 block">
            Composite Hazard Probability
          </span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-3xl font-black font-mono tracking-tight">{riskPct}%</span>
            <span className="text-xs font-mono text-slate-400">({segment.current_risk_score.toFixed(3)} / 1.000)</span>
          </div>
        </div>

        <div className="text-right">
          {isFlagged ? (
            <span className="inline-flex items-center space-x-1 bg-red-600/30 text-red-300 border border-red-500/40 px-2.5 py-1 rounded text-xs font-bold font-mono">
              <ShieldAlert className="w-3.5 h-3.5 mr-1" />
              FLAGGED CORRIDOR
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded text-xs font-medium font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              CLEAR TRANSIT
            </span>
          )}
        </div>
      </div>

      {/* SHAP Explainability Breakdown */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold text-slate-300 flex items-center">
            <HelpCircle className="w-3.5 h-3.5 text-sky-400 mr-1.5" />
            SHAP Local Feature Attribution
          </h4>
          <span className="text-[10px] text-slate-400 font-mono">Sum = 100% (No Black Box)</span>
        </div>

        <div className="space-y-3 bg-slate-900/70 p-3 rounded-lg border border-slate-800">
          
          {/* Feature 1: Precipitation */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 flex items-center font-medium">
                <CloudRain className="w-3.5 h-3.5 text-sky-400 mr-1" />
                24h Rainfall Intensity ({segment.current_rainfall_mm || segment.baseline_rainfall_mm} mm)
              </span>
              <span className="font-mono font-bold text-sky-400">{shap.rainfall_pct}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-sky-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${shap.rainfall_pct}%` }}
              />
            </div>
          </div>

          {/* Feature 2: Topographical Slope */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 flex items-center font-medium">
                <Mountain className="w-3.5 h-3.5 text-amber-400 mr-1" />
                NASA SRTM Topographical Slope ({segment.slope_deg}&deg;)
              </span>
              <span className="font-mono font-bold text-amber-400">{shap.slope_pct}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${shap.slope_pct}%` }}
              />
            </div>
          </div>

          {/* Feature 3: GSI Landslide Susceptibility */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 flex items-center font-medium">
                <History className="w-3.5 h-3.5 text-purple-400 mr-1" />
                GSI Historical Landslide Density ({segment.historical_landslide_density})
              </span>
              <span className="font-mono font-bold text-purple-400">{shap.landslide_history_pct}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-purple-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${shap.landslide_history_pct}%` }}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 flex space-x-3">
        <button
          onClick={() => onTriggerQuantum(segment)}
          className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg shadow-purple-900/30 flex items-center justify-center space-x-2 text-xs transition-all"
        >
          <Atom className="w-4 h-4 text-purple-200 animate-spin-slow" />
          <span>Formulate D-Wave QUBO Detour</span>
        </button>
      </div>

    </div>
  );
}

