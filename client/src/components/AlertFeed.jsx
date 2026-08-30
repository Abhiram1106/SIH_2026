import React from 'react';
import { ShieldAlert, Bell, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export default function AlertFeed({ alerts = [] }) {
  if (alerts.length === 0) {
    return (
      <div className="bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-xl text-center text-xs text-slate-400">
        <Bell className="w-5 h-5 mx-auto mb-1 text-slate-500" />
        No active hazard alerts. Network transit operating normally.
      </div>
    );
  }

  return (
    <div className="bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-xl shadow-lg space-y-3">
      <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-red-400" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Live Hazard Alerts ({alerts.length})
          </h4>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">Dispatched to District HQ</span>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {alerts.slice(0, 6).map((alt) => (
          <div 
            key={alt._id}
            className="bg-red-950/30 border border-red-800/50 p-2.5 rounded-lg text-xs space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-red-300">{alt.segment_name}</span>
              <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                {alt.severity}
              </span>
            </div>
            <p className="text-slate-300 text-[11px]">{alt.payload?.location_description}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-red-900/40">
              <span>Risk: {(alt.payload?.risk_score * 100).toFixed(1)}%</span>
              <span className="flex items-center font-mono">
                <Clock className="w-3 h-3 mr-1" />
                {new Date(alt.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

