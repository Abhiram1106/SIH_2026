import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { 
  Gauge, 
  Activity, 
  TrendingDown, 
  CheckCircle2, 
  AlertOctagon, 
  Layers, 
  Info,
  BookOpen
} from 'lucide-react';

export default function PhysicsInspector({ segment }) {
  const [fosData, setFosData] = useState(null);
  const [mathewData, setMathewData] = useState(null);
  const [loading, setLoading] = useState(false);

  const slope = segment?.slope_deg || 38.5;
  const rainfall = segment?.current_rainfall_mm || segment?.baseline_rainfall_mm || 15.0;

  useEffect(() => {
    const fetchPhysics = async () => {
      setLoading(true);
      try {
        const [fosRes, mathewRes] = await Promise.all([
          apiService.getFactorOfSafety(slope, rainfall),
          apiService.getMathewCurve(24.0, rainfall / 2.0)
        ]);
        setFosData(fosRes.data);
        setMathewData(mathewRes.data);
      } catch (err) {
        console.error("Physics fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPhysics();
  }, [slope, rainfall]);

  const fos = fosData?.factor_of_safety || 1.15;
  const isFosCritical = fos < 1.0;
  const isFosWarning = fos >= 1.0 && fos <= 1.3;

  return (
    <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700 pb-3">
        <div className="flex items-center space-x-2">
          <Gauge className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-sm text-white">Geotechnical Physics & Stability Mechanics</h3>
        </div>
        <span className="text-[10px] bg-slate-700 text-slate-300 font-mono px-2 py-0.5 rounded">
          Infinite Slope Model
        </span>
      </div>

      {/* Factor of Safety (FoS) Dial Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* FoS Metric */}
        <div className={`p-4 rounded-xl border space-y-2 ${
          isFosCritical 
            ? 'bg-red-950/40 border-red-800/80 text-red-200' 
            : (isFosWarning ? 'bg-amber-950/40 border-amber-800 text-amber-200' : 'bg-slate-900/60 border-slate-700 text-slate-200')
        }`}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Factor of Safety (FoS)
            </span>
            {isFosCritical ? (
              <span className="bg-red-600/30 text-red-400 border border-red-500/40 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">
                FAILURE IMMINENT
              </span>
            ) : (
              <span className="bg-emerald-600/20 text-emerald-300 text-[9px] px-1.5 py-0.5 rounded font-mono">
                EQUILIBRIUM
              </span>
            )}
          </div>

          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black font-mono">{fos}</span>
            <span className="text-xs text-slate-400 font-mono">
              {fos < 1.0 ? "(FoS < 1.0 Unstable)" : "(FoS ≥ 1.0 Stable)"}
            </span>
          </div>

          {/* FoS Progress Bar Gauge */}
          <div className="space-y-1">
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden flex">
              <div className="bg-red-500 h-2 w-1/3" title="Critical (<1.0)" />
              <div className="bg-amber-500 h-2 w-1/3" title="Marginal (1.0-1.3)" />
              <div className="bg-emerald-500 h-2 w-1/3" title="Stable (>1.3)" />
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>0.0</span>
              <span className="text-red-400 font-bold">1.0 Threshold</span>
              <span>2.5+</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-300 pt-1">
            State: <span className="font-semibold">{fosData?.stability_state || "Active Assessment"}</span>
          </p>
        </div>

        {/* Mathew et al. (2014) Rainfall I-D Threshold Card */}
        <div className="bg-slate-900/60 border border-slate-700/80 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Mathew et al. (2014) I-D Curve
            </span>
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
          </div>

          <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
            <div className="text-sky-400 font-bold">I_crit = 14.82 &times; D^(-0.39)</div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>24h Threshold:</span>
              <span className="font-bold text-amber-400">{mathewData?.critical_threshold_intensity_mm_h || 4.3} mm/h</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Current Intensity:</span>
              <span className="font-bold text-white">{(rainfall / 2.0).toFixed(1)} mm/h</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-1 flex items-center space-x-1.5">
            {mathewData?.is_threshold_breached ? (
              <span className="text-red-400 font-semibold flex items-center">
                <AlertOctagon className="w-3.5 h-3.5 mr-1 text-red-500" />
                Rainfall Threshold Breached &mdash; Debris flow risk high!
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                Sub-critical rainfall intensity.
              </span>
            )}
          </div>
        </div>

      </div>

      {/* Infinite Slope Formula Math Reference */}
      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
        <div className="font-semibold text-slate-300">Mechanical Soil Model Formulation:</div>
        <div className="text-sky-300">
          FoS = [ c' + (&gamma;z - &gamma;_w h_w) cos&sup2;&beta; tan&phi;' ] / [ &gamma;z sin&beta; cos&beta; ]
        </div>
        <div className="text-[10px] text-slate-500">
          c' = 18.5 kPa (Shale Cohesion) | &phi;' = 32&deg; (Friction Angle) | &beta; = {slope}&deg; (Slope Gradient)
        </div>
      </div>
    </div>
  );
}

