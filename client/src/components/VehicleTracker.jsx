import React from 'react';
import { Truck, AlertCircle, Info, Navigation, CheckCircle2 } from 'lucide-react';

export default function VehicleTracker({ vehicles = [], t }) {
  return (
    <div className="bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-xl shadow-lg space-y-3">
      {/* Header with Mandatory Hackathon Disclosure */}
      <div className="flex items-start justify-between border-b border-slate-700/80 pb-2.5">
        <div className="flex items-center space-x-2">
          <Truck className="w-4 h-4 text-sky-400" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            {t.dashboard.activeVehicles}
          </h4>
        </div>
        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] px-2 py-0.5 rounded font-mono font-medium">
          {t.dashboard.simulatedBadge}
        </span>
      </div>

      {/* Vehicles List */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {vehicles.map((v) => (
          <div 
            key={v.vehicle_id}
            className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-lg text-xs space-y-1.5 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400 font-mono">{v.vehicle_id}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                v.status === 'REROUTED_BY_QUANTUM_OPTIMIZER' 
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {v.status}
              </span>
            </div>

            <div className="text-slate-300 font-medium">{v.name}</div>
            
            <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-400">
              <div>📦 Cargo: <span className="text-slate-200">{v.cargo_type}</span></div>
              <div>📍 Speed: <span className="text-slate-200">{v.speed_kmh} km/h</span></div>
            </div>

            <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 flex items-center justify-between">
              <span className="truncate max-w-[200px]">Corridor: {v.route_name}</span>
              <span className="font-mono text-[10px] text-slate-500">{(v.path_progress * 100).toFixed(0)}% Done</span>
            </div>
          </div>
        ))}
      </div>

      <div className="text-[10px] text-slate-400 flex items-center space-x-1 pt-1 bg-slate-900/40 p-2 rounded">
        <Info className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
        <span>Synthetic vehicle traces along real Aizawl GeoJSON routes (per Constraint C-2).</span>
      </div>
    </div>
  );
}

