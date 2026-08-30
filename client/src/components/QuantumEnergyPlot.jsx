import React from 'react';
import { Atom, Zap, TrendingDown, Layers, ShieldCheck } from 'lucide-react';

export default function QuantumEnergyPlot({ energySpectrum = [], groundEnergy = -2.025, solveTimeMs = 18.5 }) {
  // Sample fallback spectrum if none provided
  const spectrum = energySpectrum && energySpectrum.length > 0 ? energySpectrum : [
    { energy_level: -2.025, num_occurrences: 78, is_ground_state: true },
    { energy_level: -1.340, num_occurrences: 24, is_ground_state: false },
    { energy_level: -0.620, num_occurrences: 12, is_ground_state: false },
    { energy_level: +0.450, num_occurrences: 6, is_ground_state: false }
  ];

  const minE = Math.min(...spectrum.map(s => s.energy_level)) - 0.5;
  const maxE = Math.max(...spectrum.map(s => s.energy_level)) + 0.5;

  const svgWidth = 420;
  const svgHeight = 120;
  const padding = 30;

  const getX = (idx) => padding + (idx / (spectrum.length - 1 || 1)) * (svgWidth - 2 * padding);
  const getY = (energy) => svgHeight - padding - ((energy - minE) / (maxE - minE || 1)) * (svgHeight - 2 * padding);

  return (
    <div className="bg-slate-900/90 border border-purple-500/40 rounded-xl p-4 space-y-3 shadow-lg shadow-purple-950/40">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center space-x-2">
          <Atom className="w-4 h-4 text-purple-400 animate-spin-slow" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            D-Wave Quantum Annealing Energy Spectrum
          </h4>
        </div>
        <span className="text-[10px] text-purple-300 font-mono bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/60">
          QPU Time: {solveTimeMs} ms
        </span>
      </div>

      {/* SVG Energy Landscape Visualization */}
      <div className="relative">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-24 overflow-visible">
          {/* Energy Axis Lines */}
          <line x1={padding} y1={padding} x2={svgWidth - padding} y2={padding} stroke="#334155" strokeDasharray="3 3" />
          <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="#64748b" />

          {/* Energy Curve */}
          <path
            d={spectrum.reduce((acc, pt, i) => {
              const x = getX(i);
              const y = getY(pt.energy_level);
              return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
            }, '')}
            fill="none"
            stroke="#a855f7"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Energy Eigenstate Bars & Circles */}
          {spectrum.map((pt, i) => {
            const cx = getX(i);
            const cy = getY(pt.energy_level);
            return (
              <g key={i}>
                <line x1={cx} y1={cy} x2={cx} y2={svgHeight - padding} stroke={pt.is_ground_state ? "#38bdf8" : "#64748b"} strokeWidth="1.5" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={pt.is_ground_state ? 6 : 4}
                  fill={pt.is_ground_state ? "#38bdf8" : "#c084fc"}
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <text x={cx} y={cy - 10} fill={pt.is_ground_state ? "#38bdf8" : "#94a3b8"} fontSize="9" textAnchor="middle" fontFamily="monospace">
                  {pt.energy_level}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
          <span className="text-sky-400 font-bold">⚡ Ground State (Optimal Detour)</span>
          <span className="text-slate-500">Excited States (Sub-optimal)</span>
          <span className="text-amber-400">Classical Trap Minima</span>
        </div>
      </div>

      <div className="bg-purple-950/30 border border-purple-900/50 p-2 rounded-lg text-[10px] text-slate-300 flex items-center justify-between font-mono">
        <span>Transverse Field Annealing: &Delta;(t) &rarr; 0</span>
        <span className="text-purple-300 font-bold">Pegasus Topology QPU</span>
      </div>
    </div>
  );
}

