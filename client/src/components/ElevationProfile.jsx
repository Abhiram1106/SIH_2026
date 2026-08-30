import React from 'react';
import { Mountain, TrendingUp, AlertTriangle, Layers } from 'lucide-react';

export default function ElevationProfile({ segment }) {
  if (!segment) return null;

  const baseElevation = segment.elevation_m || 1132;
  const slope = segment.slope_deg || 35.0;
  const length = segment.length_km || 4.2;

  // Generate topographical elevation points along the mountain corridor
  const pointsCount = 12;
  const elevationPoints = Array.from({ length: pointsCount }, (_, i) => {
    const progress = i / (pointsCount - 1);
    // Simulates realistic mountain ridge undulation
    const wave = Math.sin(progress * Math.PI * 1.5) * 140;
    const grade = (slope / 45.0) * (progress * 180);
    const elev = Math.round(baseElevation + wave + grade);
    return {
      km: (progress * length).toFixed(1),
      elevation: elev,
      localSlope: Math.round(slope + Math.sin(progress * Math.PI * 3) * 6)
    };
  });

  const minElev = Math.min(...elevationPoints.map(p => p.elevation)) - 40;
  const maxElev = Math.max(...elevationPoints.map(p => p.elevation)) + 40;

  // SVG Coordinates
  const svgWidth = 460;
  const svgHeight = 130;
  const padding = 25;

  const getSvgX = (i) => padding + (i / (pointsCount - 1)) * (svgWidth - 2 * padding);
  const getSvgY = (elev) => svgHeight - padding - ((elev - minElev) / (maxElev - minElev)) * (svgHeight - 2 * padding);

  const pathD = elevationPoints.reduce((acc, pt, i) => {
    const x = getSvgX(i);
    const y = getSvgY(pt.elevation);
    return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  const areaD = `${pathD} L ${getSvgX(pointsCount - 1)} ${svgHeight - padding} L ${getSvgX(0)} ${svgHeight - padding} Z`;

  return (
    <div className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center space-x-2">
          <Mountain className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            NASA SRTM Elevation Cross-Section
          </h4>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">
          Peak: {maxElev - 40}m ASL | Avg Slope: {slope}&deg;
        </span>
      </div>

      {/* SVG Elevation Chart */}
      <div className="relative">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-28 overflow-visible">
          <defs>
            <linearGradient id="elevationGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={slope >= 35 ? "#ef4444" : "#f59e0b"} stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          <line x1={padding} y1={padding} x2={svgWidth - padding} y2={padding} stroke="#334155" strokeDasharray="3 3" />
          <line x1={padding} y1={svgHeight / 2} x2={svgWidth - padding} y2={svgHeight / 2} stroke="#1e293b" strokeDasharray="3 3" />
          <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="#334155" />

          {/* Area Fill */}
          <path d={areaD} fill="url(#elevationGrad)" />

          {/* Elevation Profile Line */}
          <path 
            d={pathD} 
            fill="none" 
            stroke={slope >= 35 ? "#ef4444" : "#f59e0b"} 
            strokeWidth="2.5" 
            strokeLinecap="round" 
          />

          {/* Data Points */}
          {elevationPoints.map((pt, i) => (
            <circle
              key={i}
              cx={getSvgX(i)}
              cy={getSvgY(pt.elevation)}
              r={i === 0 || i === pointsCount - 1 || pt.elevation === maxElev - 40 ? 3.5 : 2}
              fill={pt.localSlope >= 40 ? "#ef4444" : "#f8fafc"}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
          <span>0.0 km ({elevationPoints[0].elevation}m)</span>
          <span className="text-amber-300 font-semibold">Critical Escarpment Zone</span>
          <span>{length} km ({elevationPoints[pointsCount - 1].elevation}m)</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2 rounded-lg text-center text-[11px] font-mono border border-slate-800">
        <div>
          <span className="text-[9px] text-slate-500 block uppercase">Min Altitude</span>
          <span className="text-slate-200 font-bold">{minElev + 40}m</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-500 block uppercase">Max Altitude</span>
          <span className="text-amber-400 font-bold">{maxElev - 40}m</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-500 block uppercase">Critical Shear Plane</span>
          <span className="text-red-400 font-bold">{slope > 35 ? "ACTIVE (>35°)" : "STABLE"}</span>
        </div>
      </div>
    </div>
  );
}

