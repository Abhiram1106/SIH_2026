import React, { useState } from 'react';
import { CloudRain, Play, RotateCcw, AlertTriangle, CloudLightning } from 'lucide-react';

export default function RainfallSimulator({ currentOffset, onSimulate, t }) {
  const [sliderVal, setSliderVal] = useState(currentOffset || 0);
  const [loading, setLoading] = useState(false);

  const handleApply = async (val) => {
    setLoading(true);
    await onSimulate(val);
    setLoading(false);
  };

  return (
    <div className="bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-xl shadow-lg space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
            <CloudRain className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {t.dashboard.simulateRainfall}
            </h4>
            <p className="text-[11px] text-slate-400">
              Live weather trigger to test instant corridor recalculation
            </p>
          </div>
        </div>

        {sliderVal > 0 && (
          <span className="bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs px-2 py-0.5 rounded font-mono font-bold">
            +{sliderVal} mm/h Storm
          </span>
        )}
      </div>

      {/* Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>0 mm (Normal)</span>
          <span>45 mm (Heavy)</span>
          <span>90 mm (Cloudburst)</span>
        </div>
        <input
          type="range"
          min="0"
          max="95"
          step="5"
          value={sliderVal}
          onChange={(e) => setSliderVal(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
        />
      </div>

      {/* Quick Scenario Triggers */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => { setSliderVal(0); handleApply(0); }}
          className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded transition-colors flex items-center space-x-1"
          disabled={loading}
        >
          <RotateCcw className="w-3 h-3" />
          <span>Baseline</span>
        </button>

        <button
          onClick={() => { setSliderVal(35); handleApply(35); }}
          className="px-2.5 py-1 bg-sky-900/60 hover:bg-sky-800 text-sky-200 border border-sky-700/50 text-xs rounded transition-colors flex items-center space-x-1"
          disabled={loading}
        >
          <CloudRain className="w-3 h-3 text-sky-400" />
          <span>Monsoon Surge (+35mm)</span>
        </button>

        <button
          onClick={() => { setSliderVal(75); handleApply(75); }}
          className="px-2.5 py-1 bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-700/50 text-xs rounded transition-colors flex items-center space-x-1 font-semibold"
          disabled={loading}
        >
          <CloudLightning className="w-3 h-3 text-red-400" />
          <span>Cyclone Remal Storm (+75mm)</span>
        </button>

        {sliderVal !== currentOffset && (
          <button
            onClick={() => handleApply(sliderVal)}
            className="ml-auto px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded shadow transition-colors flex items-center space-x-1"
            disabled={loading}
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Apply Simulation</span>
          </button>
        )}
      </div>
    </div>
  );
}

