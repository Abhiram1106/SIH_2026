import React from 'react';
import { 
  X, 
  Atom, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Zap,
  Clock,
  ShieldCheck
} from 'lucide-react';
import QuantumEnergyPlot from './QuantumEnergyPlot';

export default function QuantumViewer({ result, onClose, t }) {
  if (!result) return null;

  const candidates = result.candidate_evaluations || [];
  const quantumRoute = candidates.find(c => c.is_quantum_optimal) || candidates[0];
  const classicalRoute = candidates.find(c => c.is_classical_optimal) || candidates[0];

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-purple-500/40 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-purple-950/50 p-6 space-y-6">
        
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Atom className="w-7 h-7 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white">D-Wave QUBO Quantum Route Optimizer</h2>
                <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                  {result.fallback_used ? "FALLBACK EMULATION" : "QPU SOLVED"}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Job ID: {result.dwave_job_id} | Solver: {result.solver_name}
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

        {/* Quantum Hardware Telemetry Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-xl">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">QPU Solve Time</span>
            <div className="flex items-center space-x-1.5 mt-1">
              <Clock className="w-4 h-4 text-sky-400" />
              <span className="text-lg font-bold font-mono text-sky-400">{result.solve_time_ms} ms</span>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-xl">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Ground Energy</span>
            <div className="flex items-center space-x-1.5 mt-1">
              <Zap className="w-4 h-4 text-purple-400" />
              <span className="text-lg font-bold font-mono text-purple-400">{result.returned_energy}</span>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-xl">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Problem Type</span>
            <div className="flex items-center space-x-1.5 mt-1">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold font-mono text-emerald-400">QUBO (Binary)</span>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-xl">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Anneal Time</span>
            <div className="flex items-center space-x-1.5 mt-1">
              <Atom className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-bold font-mono text-amber-400">{result.qpu_annealing_time_us || 20.0} &mu;s</span>
            </div>
          </div>
        </div>

        {/* Quantum Annealing Energy Spectrum Landscape */}
        <QuantumEnergyPlot 
          energySpectrum={result.energy_spectrum} 
          groundEnergy={result.returned_energy} 
          solveTimeMs={result.solve_time_ms} 
        />

        {/* Side-by-Side Comparison: Quantum vs Classical */}
        <div>
          <h3 className="text-xs uppercase tracking-wider font-bold text-slate-300 mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 text-sky-400 mr-1.5" />
            Live Differentiator: Quantum Multi-Objective vs Classical Shortest
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Quantum Optimal Card */}
            <div className="bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border-2 border-purple-500/60 p-4 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute top-2 right-2 bg-purple-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                Quantum Selected
              </div>
              <div className="flex items-center space-x-2 text-purple-400 font-bold text-sm mb-2">
                <Atom className="w-4 h-4" />
                <span>{quantumRoute?.name}</span>
              </div>
              <p className="text-xs text-slate-300 mb-3">
                Minimizes composite danger cost while preserving transit speed.
              </p>

              <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-purple-900/50 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block">Cumulative Risk</span>
                  <span className="text-emerald-400 font-bold">{(quantumRoute?.cumulative_risk * 100).toFixed(0)}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Distance</span>
                  <span className="text-slate-200">{quantumRoute?.distance_km} km</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Est. Time</span>
                  <span className="text-slate-200">{quantumRoute?.estimated_time_min} min</span>
                </div>
              </div>
            </div>

            {/* Classical Shortest Card */}
            <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl relative">
              <div className="absolute top-2 right-2 bg-slate-700 text-slate-300 text-[10px] font-semibold uppercase px-2 py-0.5 rounded">
                Classical Dijkstra
              </div>
              <div className="flex items-center space-x-2 text-slate-300 font-bold text-sm mb-2">
                <Cpu className="w-4 h-4 text-slate-400" />
                <span>{classicalRoute?.name}</span>
              </div>
              <p className="text-xs text-slate-400 mb-3">
                Pure shortest-distance route (often traverses perilous mudflow zones).
              </p>

              <div className="grid grid-cols-3 gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block">Cumulative Risk</span>
                  <span className="text-red-400 font-bold">{(classicalRoute?.cumulative_risk * 100).toFixed(0)}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Distance</span>
                  <span className="text-slate-200">{classicalRoute?.distance_km} km</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Est. Time</span>
                  <span className="text-slate-200">{classicalRoute?.estimated_time_min} min</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Candidate Routes Table */}
        <div>
          <h4 className="text-xs font-bold text-slate-300 mb-2">All Evaluated Detour Candidates</h4>
          <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-2.5 font-semibold">Route Option</th>
                  <th className="p-2.5 font-semibold">Risk</th>
                  <th className="p-2.5 font-semibold">Distance</th>
                  <th className="p-2.5 font-semibold">QUBO Cost</th>
                  <th className="p-2.5 font-semibold text-right">Solver Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {candidates.map((cand) => (
                  <tr key={cand.route_id} className={cand.is_quantum_optimal ? 'bg-purple-950/20 text-white' : 'text-slate-300'}>
                    <td className="p-2.5 font-sans font-medium">{cand.name}</td>
                    <td className="p-2.5">
                      <span className={cand.cumulative_risk >= 0.7 ? 'text-red-400' : 'text-emerald-400'}>
                        {(cand.cumulative_risk * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="p-2.5">{cand.distance_km} km</td>
                    <td className="p-2.5">{cand.cost_metric}</td>
                    <td className="p-2.5 text-right font-sans">
                      {cand.is_quantum_optimal ? (
                        <span className="inline-flex items-center text-purple-400 font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Optimal QUBO
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Alternate</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-5 rounded-lg text-xs transition-colors"
          >
            Close Quantum Analysis
          </button>
        </div>

      </div>
    </div>
  );
}
