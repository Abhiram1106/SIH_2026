import React from 'react';
import { 
  X, 
  AlertOctagon, 
  ShieldAlert, 
  Truck, 
  Atom, 
  CheckCircle2, 
  FileText, 
  CloudLightning,
  Volume2
} from 'lucide-react';

export default function CrisisModal({ crisisData, onClose }) {
  if (!crisisData) return null;

  return (
    <div className="fixed inset-0 z-[2500] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-slate-900 border-2 border-red-600/80 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-red-950/80 p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-red-900/60 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-red-600/30 border border-red-500 flex items-center justify-center text-red-400 animate-pulse">
              <CloudLightning className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-black text-red-400 uppercase tracking-wide">
                  Emergency Mobilization Protocol
                </h2>
                <span className="bg-red-600 text-white font-mono text-[10px] px-2 py-0.5 rounded font-black">
                  RED ALERT
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-0.5">
                Event: {crisisData.crisis_event} &bull; Rainfall Surge: +{crisisData.rainfall_surge_mm} mm/h
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Executive Summary */}
        <div className="bg-red-950/30 border border-red-800/60 p-4 rounded-xl space-y-2 text-xs text-red-200">
          <div className="font-bold flex items-center space-x-1.5 text-red-300 uppercase tracking-wider text-[11px]">
            <ShieldAlert className="w-4 h-4" />
            <span>MDoNER &amp; State Emergency Operation Centre Briefing</span>
          </div>
          <p className="leading-relaxed text-slate-200">{crisisData.executive_briefing}</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl font-mono">
            <span className="text-[10px] text-slate-400 block uppercase">Critical Corridors Flagged</span>
            <span className="text-2xl font-black text-red-400">{crisisData.critical_corridors_flagged} Corridors</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-xl font-mono">
            <span className="text-[10px] text-slate-400 block uppercase">Quantum Multi-Convoy Reroute</span>
            <span className="text-2xl font-black text-emerald-400">100% Success</span>
          </div>
        </div>

        {/* Rerouted Convoys */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center">
            <Truck className="w-4 h-4 text-sky-400 mr-1.5" />
            Active Supply Convoys Successfully Rerouted via QUBO
          </h4>

          <div className="space-y-2">
            {crisisData.emergency_rerouted_vehicles?.map((v, i) => (
              <div key={i} className="bg-slate-950/70 border border-slate-800 p-3 rounded-lg flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="font-bold text-sky-400 block">{v.vehicle_id} ({v.cargo})</span>
                  <span className="text-slate-400 text-[11px]">New Corridor: <strong className="text-emerald-300">{v.new_route}</strong></span>
                </div>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] px-2 py-1 rounded font-bold">
                  Bypassed Hazard
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 px-6 rounded-lg text-xs transition-colors shadow-lg shadow-red-950"
          >
            Acknowledge Emergency Status
          </button>
        </div>

      </div>
    </div>
  );
}

