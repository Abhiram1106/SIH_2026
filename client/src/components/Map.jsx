import React, { useEffect, useState } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Polyline, 
  Popup, 
  Marker, 
  Tooltip, 
  useMap 
} from 'react-leaflet';
import L from 'leaflet';
import { 
  AlertTriangle, 
  Truck, 
  Layers, 
  ShieldAlert, 
  Navigation, 
  Atom,
  Info
} from 'lucide-react';

// Fix default leaflet marker icon issue in React bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom vehicle SVG icon
const createVehicleIcon = (cargoType) => L.divIcon({
  className: 'custom-vehicle-marker',
  html: `<div style="
    background: #0284c7; 
    border: 2px solid #ffffff; 
    border-radius: 50%; 
    width: 28px; 
    height: 28px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    box-shadow: 0 0 12px rgba(2, 132, 199, 0.8);
  ">
    <span style="color: white; font-size: 14px;">🚚</span>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14]
});

// Custom hazard marker icon
const createHazardIcon = (severity) => L.divIcon({
  className: 'custom-hazard-marker',
  html: `<div style="
    background: ${severity === 'CRITICAL' ? '#ef4444' : '#f59e0b'}; 
    border: 2px solid #ffffff; 
    border-radius: 50%; 
    width: 26px; 
    height: 26px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    box-shadow: 0 0 10px rgba(239, 68, 68, 0.9);
  ">
    <span style="color: white; font-size: 13px;">⚠️</span>
  </div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13]
});

export default function Map({ 
  segments = [], 
  vehicles = [], 
  reports = [], 
  selectedSegment, 
  onSelectSegment, 
  onTriggerQuantum,
  quantumResult,
  t
}) {
  const [mapStyle, setMapStyle] = useState('dark');

  // Aizawl district coordinates center
  const aizawlCenter = [23.7430, 92.7240];

  const getSegmentColor = (score, isFlagged) => {
    if (isFlagged || score >= 0.70) return '#ef4444'; // Red
    if (score >= 0.40) return '#f59e0b';            // Amber
    return '#10b981';                               // Emerald Green
  };

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
      
      {/* Map Control Bar Overlay */}
      <div className="absolute top-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur border border-slate-700 p-2.5 rounded-lg shadow-lg flex items-center space-x-3 text-xs">
        <span className="font-semibold text-slate-300 flex items-center">
          <Layers className="w-3.5 h-3.5 mr-1 text-sky-400" />
          Basemap:
        </span>
        <button
          onClick={() => setMapStyle('dark')}
          className={`px-2 py-1 rounded transition-colors ${mapStyle === 'dark' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
        >
          Carto Dark
        </button>
        <button
          onClick={() => setMapStyle('osm')}
          className={`px-2 py-1 rounded transition-colors ${mapStyle === 'osm' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
        >
          OpenStreetMap
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/95 backdrop-blur border border-slate-700 p-3 rounded-lg shadow-xl text-xs space-y-1.5 hidden sm:block">
        <div className="font-bold text-slate-200 border-b border-slate-800 pb-1 flex items-center justify-between">
          <span>Corridor Hazard Risk</span>
          <span className="text-[10px] text-slate-400">Aizawl (Mizoram)</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-300">
          <div className="w-4 h-1.5 bg-emerald-500 rounded"></div>
          <span>Low Hazard (Score &le; 0.40)</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-300">
          <div className="w-4 h-1.5 bg-amber-500 rounded"></div>
          <span>Moderate Risk (0.41 – 0.69)</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-300 font-semibold text-red-400">
          <div className="w-4 h-1.5 bg-red-500 rounded animate-pulse"></div>
          <span>High-Risk Flagged (&ge; 0.70)</span>
        </div>
      </div>

      {/* Leaflet Container */}
      <MapContainer
        center={aizawlCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &amp; OpenStreetMap'
          url={
            mapStyle === 'dark'
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
        />

        {/* Road Network Segments */}
        {segments.map((seg) => {
          const coords = (seg.geometry?.coordinates || []).map(c => [c[1], c[0]]); // Leaflet uses [lat, lng]
          const isSelected = selectedSegment && (selectedSegment.osm_way_id === seg.osm_way_id || selectedSegment._id === seg._id);
          const color = getSegmentColor(seg.current_risk_score, seg.is_flagged);
          const weight = isSelected ? 8 : (seg.is_flagged ? 6 : 4);
          const opacity = isSelected ? 1.0 : 0.85;

          return (
            <Polyline
              key={seg.osm_way_id || seg._id}
              positions={coords}
              pathOptions={{
                color: color,
                weight: weight,
                opacity: opacity,
                dashArray: seg.is_flagged ? '8, 8' : null,
                className: seg.is_flagged ? 'hazard-pulsing' : ''
              }}
              eventHandlers={{
                click: () => onSelectSegment(seg)
              }}
            >
              <Popup>
                <div className="p-1 text-xs space-y-2 min-w-[220px]">
                  <div className="font-bold text-sm text-white flex items-center justify-between">
                    <span>{seg.name}</span>
                    {seg.is_flagged && (
                      <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] px-1.5 py-0.5 rounded font-mono">
                        FLAGGED
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-800/80 p-2 rounded border border-slate-700">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Risk Score:</span>
                      <span className={`font-mono font-bold ${seg.is_flagged ? 'text-red-400' : 'text-emerald-400'}`}>
                        {(seg.current_risk_score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Slope Angle:</span>
                      <span className="font-mono text-slate-200">{seg.slope_deg}&deg;</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Rainfall:</span>
                      <span className="font-mono text-slate-200">{seg.current_rainfall_mm || seg.baseline_rainfall_mm} mm</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Length:</span>
                      <span className="font-mono text-slate-200">{seg.length_km || 3.5} km</span>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={() => onSelectSegment(seg)}
                      className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-medium py-1 px-2 rounded text-center transition-colors text-[11px]"
                    >
                      Inspect SHAP
                    </button>
                    {seg.is_flagged && (
                      <button
                        onClick={() => onTriggerQuantum(seg)}
                        className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-medium py-1 px-2 rounded text-center transition-colors text-[11px] flex items-center justify-center space-x-1"
                      >
                        <Atom className="w-3 h-3" />
                        <span>QUBO Detour</span>
                      </button>
                    )}
                  </div>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* Quantum-Selected Alternate Route Overlay */}
        {quantumResult && quantumResult.candidate_evaluations && (
          <>
            {quantumResult.candidate_evaluations.map((cand) => {
              if (!cand.geometry?.coordinates) return null;
              const coords = cand.geometry.coordinates.map(c => [c[1], c[0]]);
              const isQuantumOptimal = cand.is_quantum_optimal;
              const isClassicalOptimal = cand.is_classical_optimal;

              return (
                <Polyline
                  key={cand.route_id}
                  positions={coords}
                  pathOptions={{
                    color: isQuantumOptimal ? '#38bdf8' : (isClassicalOptimal ? '#c084fc' : '#94a3b8'),
                    weight: isQuantumOptimal ? 7 : 4,
                    opacity: isQuantumOptimal ? 1.0 : 0.6,
                    dashArray: isQuantumOptimal ? null : '6, 6'
                  }}
                >
                  <Tooltip permanent={isQuantumOptimal} direction="top">
                    <span className="text-[11px] font-bold text-slate-900">
                      {isQuantumOptimal ? '⚡ Quantum Optimal Bypass' : (isClassicalOptimal ? '📍 Classical Shortest' : cand.name)}
                    </span>
                  </Tooltip>
                </Polyline>
              );
            })}
          </>
        )}

        {/* Simulated Fleet Vehicles */}
        {vehicles.map((v) => {
          if (!v.current_coordinates) return null;
          const pos = [v.current_coordinates[1], v.current_coordinates[0]];

          return (
            <Marker
              key={v.vehicle_id}
              position={pos}
              icon={createVehicleIcon(v.cargo_type)}
            >
              <Popup>
                <div className="p-1 text-xs space-y-1.5 min-w-[200px]">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                    <span className="font-bold text-sky-400">{v.name}</span>
                  </div>
                  
                  {/* Mandatory Disclosure Label (Constraint C-2 / FR-7) */}
                  <div className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] px-1.5 py-0.5 rounded font-mono font-medium text-center">
                    {v.disclosure || "Simulated — Demo Only"}
                  </div>

                  <p className="text-slate-300 text-[11px]">
                    <span className="text-slate-400">Cargo:</span> {v.cargo_type}
                  </p>
                  <p className="text-slate-300 text-[11px]">
                    <span className="text-slate-400">Route:</span> {v.route_name}
                  </p>
                  <p className="text-slate-300 text-[11px]">
                    <span className="text-slate-400">Status:</span>{' '}
                    <span className="text-emerald-400 font-medium">{v.status}</span>
                  </p>
                </div>
              </Popup>
              <Tooltip direction="top" offset={[0, -10]}>
                <div className="text-[10px]">
                  <div className="font-bold">{v.vehicle_id}</div>
                  <div className="text-amber-300 font-mono text-[9px]">{v.disclosure}</div>
                </div>
              </Tooltip>
            </Marker>
          );
        })}

        {/* Field Incident Markers */}
        {reports.map((rep) => {
          if (!rep.location?.coordinates) return null;
          const pos = [rep.location.coordinates[1], rep.location.coordinates[0]];

          return (
            <Marker
              key={rep._id}
              position={pos}
              icon={createHazardIcon(rep.severity)}
            >
              <Popup>
                <div className="p-1 text-xs space-y-1.5 min-w-[210px]">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                    <span className="font-bold text-red-400 capitalize">{rep.category?.replace('_', ' ')}</span>
                    <span className="bg-red-500/20 text-red-300 text-[10px] px-1 rounded">{rep.severity}</span>
                  </div>
                  <p className="text-slate-200">{rep.description}</p>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                    <div>Linked Road: {rep.nearest_segment_name} ({rep.distance_to_segment_m}m)</div>
                    <div>By: {rep.reporter_name}</div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

      </MapContainer>
    </div>
  );
}

