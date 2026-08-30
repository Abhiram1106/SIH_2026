import React, { useState } from 'react';
import { apiService } from '../services/api';
import { 
  Settings, 
  ShieldCheck, 
  Key, 
  Sliders, 
  Database, 
  CheckCircle2, 
  AlertCircle,
  FileCheck2,
  Lock
} from 'lucide-react';

export default function AdminSettings({ t }) {
  const [threshold, setThreshold] = useState(0.70);
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleUpdateThreshold = async () => {
    try {
      setSaving(true);
      await apiService.updateThreshold(threshold);
      setMsg("Risk flagging threshold updated successfully across the network.");
    } catch (err) {
      setMsg("Error updating threshold.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="border-b border-slate-700 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Settings className="w-5 h-5 text-sky-400" />
          <span>{t.nav.admin}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          System parameters, threshold controls, and transparent legal/licensing audit records
        </p>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-lg text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Grid: Thresholds & Service Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Risk Threshold Controls */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-700 pb-3">
            <Sliders className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-sm text-white">Automated Hazard Flagging Threshold</h3>
          </div>

          <p className="text-xs text-slate-300">
            Road segments exceeding this composite probability score are automatically marked as <span className="text-red-400 font-semibold">FLAGGED CORRIDORS</span> and trigger instant D-Wave QUBO alternate detour formulation.
          </p>

          <div className="space-y-2 bg-slate-900/60 p-4 rounded-lg border border-slate-800">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Current Threshold:</span>
              <span className="text-sky-400 font-bold">{(threshold * 100).toFixed(0)}% (Score {threshold})</span>
            </div>
            <input
              type="range"
              min="0.40"
              max="0.90"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.40 (High Alert)</span>
              <span>0.70 (Standard Default)</span>
              <span>0.90 (Emergency Only)</span>
            </div>
          </div>

          <button
            onClick={handleUpdateThreshold}
            disabled={saving}
            className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2 px-4 rounded-lg text-xs transition-colors"
          >
            {saving ? "Saving..." : "Apply New Risk Threshold"}
          </button>
        </div>

        {/* Legal & Regulatory Compliance Audit */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-700 pb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">Legal & Regulatory Compliance (SRS §11)</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold text-emerald-400">
                <span>India Geospatial Guidelines (2021)</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">COMPLIANT</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Platform uses only already-public data (OSM, NASA SRTM ~30m, GSI Bhukosh published inventory). No restricted high-precision physical border survey conducted.
              </p>
            </div>

            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold text-emerald-400">
                <span>US Quantum Cloud API Export Controls</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">VERIFIED</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Cloud API usage of D-Wave Leap SaaS platform is unrestricted commercial cloud access for Indian developers.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Verified Data Sources & Licensing Matrix */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center space-x-2">
            <FileCheck2 className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-sm text-white">Verified Tech Stack & Data Licensing (SRS §10)</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Cross-Checked Master Matrix</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/60 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Component / Data Source</th>
                <th className="p-3">Role in Platform</th>
                <th className="p-3">License Model</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              <tr>
                <td className="p-3 font-sans font-medium text-white">OpenStreetMap (OSM)</td>
                <td className="p-3 font-sans text-slate-300">Aizawl road network basemap</td>
                <td className="p-3 text-slate-400">ODbL / Public Free</td>
                <td className="p-3 text-emerald-400 font-sans font-semibold">Active Free</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-medium text-white">GSI Bhukosh / Bhusanket</td>
                <td className="p-3 font-sans text-slate-300">Historical landslide inventory & susceptibility</td>
                <td className="p-3 text-slate-400">Public Govt Open Data</td>
                <td className="p-3 text-emerald-400 font-sans font-semibold">Verified (19 Events)</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-medium text-white">NASA SRTM</td>
                <td className="p-3 font-sans text-slate-300">Elevation & slope derivations</td>
                <td className="p-3 text-slate-400">Public Domain (US Gov)</td>
                <td className="p-3 text-emerald-400 font-sans font-semibold">Ingested</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-medium text-white">D-Wave Ocean SDK / Leap</td>
                <td className="p-3 font-sans text-slate-300">QUBO quantum candidate route optimization</td>
                <td className="p-3 text-slate-400">Apache 2.0 / Free Trial QPU</td>
                <td className="p-3 text-purple-400 font-sans font-semibold">Integrated (dimod)</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-medium text-white">Twilio Programmable Voice/SMS</td>
                <td className="p-3 font-sans text-slate-300">Alerts & Missed-call IVR reporting</td>
                <td className="p-3 text-slate-400">Trial Credit / Pay-as-you-go</td>
                <td className="p-3 text-amber-400 font-sans font-semibold">Simulated Webhook</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

