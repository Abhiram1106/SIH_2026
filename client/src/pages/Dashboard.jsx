import React, { useState, useEffect } from 'react';
import Map from '../components/Map';
import SHAPDrawer from '../components/SHAPDrawer';
import QuantumViewer from '../components/QuantumViewer';
import RainfallSimulator from '../components/RainfallSimulator';
import VehicleTracker from '../components/VehicleTracker';
import AlertFeed from '../components/AlertFeed';
import ElevationProfile from '../components/ElevationProfile';
import PhysicsInspector from '../components/PhysicsInspector';
import IVRStudio from '../components/IVRStudio';
import CrisisModal from '../components/CrisisModal';
import { apiService, initSocket } from '../services/api';
import { 
  Activity, 
  ShieldAlert, 
  CheckCircle2, 
  CloudRain, 
  Atom, 
  Mountain,
  RefreshCw,
  SlidersHorizontal,
  CloudLightning,
  Sparkles,
  PhoneCall
} from 'lucide-react';

export default function Dashboard({ 
  t, 
  selectedDistrict = 'Aizawl',
  crisisData,
  showCrisisModal,
  setShowCrisisModal,
  soundEnabled
}) {
  const [segments, setSegments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [reports, setReports] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [quantumResult, setQuantumResult] = useState(null);
  const [showQuantumModal, setShowQuantumModal] = useState(false);
  const [currentRainfallOffset, setCurrentRainfallOffset] = useState(0);
  const [activeSubTab, setActiveSubTab] = useState('shap'); // 'shap' | 'elevation' | 'physics' | 'ivr'
  const [loading, setLoading] = useState(true);

  const fetchDistrictData = async (district) => {
    try {
      setLoading(true);
      const [segRes, vehRes, repRes, altRes] = await Promise.all([
        apiService.getSegments(district),
        apiService.getVehicles(),
        apiService.getReports(),
        apiService.getAlerts()
      ]);

      const loadedSegs = segRes.data.segments || [];
      setSegments(loadedSegs);
      setCurrentRainfallOffset(segRes.data.current_rainfall_offset_mm || 0);
      setVehicles(vehRes.data.vehicles || []);
      setReports(repRes.data.reports || []);
      setAlerts(altRes.data.alerts || []);
      
      const flagged = loadedSegs.find(s => s.is_flagged || s.current_risk_score >= 0.70);
      if (flagged) {
        setSelectedSegment(flagged);
      } else if (loadedSegs.length > 0) {
        setSelectedSegment(loadedSegs[0]);
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistrictData(selectedDistrict);

    const socket = initSocket();
    socket.on('vehicle_telemetry', (data) => {
      if (data?.vehicles) setVehicles(data.vehicles);
    });

    socket.on('new_alert', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev]);
      if (soundEnabled) {
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime);
          osc.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        } catch (e) {}
      }
    });

    return () => socket.disconnect();
  }, [selectedDistrict, soundEnabled]);

  const handleSimulateRainfall = async (offsetMm) => {
    try {
      const res = await apiService.simulateRainfall(offsetMm, selectedDistrict);
      setSegments(res.data.segments || []);
      setCurrentRainfallOffset(res.data.rainfall_offset_mm);
      
      if (selectedSegment) {
        const updated = res.data.segments.find(s => s.osm_way_id === selectedSegment.osm_way_id);
        if (updated) setSelectedSegment(updated);
      }
    } catch (err) {
      console.error("Simulation error:", err);
    }
  };

  const handleTriggerQuantum = async (seg) => {
    try {
      const res = await apiService.solveQuantumRoute(seg.osm_way_id || seg._id);
      setQuantumResult(res.data);
      setShowQuantumModal(true);
    } catch (err) {
      console.error("Quantum solve error:", err);
    }
  };

  const flaggedCount = segments.filter(s => s.is_flagged || s.current_risk_score >= 0.70).length;
  const avgRisk = segments.length > 0 
    ? (segments.reduce((acc, s) => acc + s.current_risk_score, 0) / segments.length * 100).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Top Regional Operational Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">{t.dashboard.totalRoads}</span>
            <Activity className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono mt-1">{segments.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">📍 {selectedDistrict} Strategic Lifelines</div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">{t.dashboard.flaggedCorridors}</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <div className={`text-2xl font-black font-mono mt-1 ${flaggedCount > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
            {flaggedCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Risk Threshold &ge; 70%</div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">{t.dashboard.avgRiskScore}</span>
            <CloudRain className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono mt-1">{avgRisk}%</div>
          <div className="text-[11px] text-slate-400 mt-1">Rainfall Surge: +{currentRainfallOffset} mm/h</div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Active Supply Fleets</span>
            <span className="bg-amber-500/20 text-amber-300 text-[9px] px-1.5 py-0.5 rounded font-mono">SIMULATED</span>
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono mt-1">{vehicles.length} Convoys</div>
          <div className="text-[11px] text-slate-400 mt-1">Emergency Med &amp; Food Cargo</div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

      </div>

      {/* Main Grid: GIS Map + Sub-Module Tabbed Operations Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive GIS Map & Weather Trigger */}
        <div className="lg:col-span-8 space-y-4">
          <div className="h-[560px] w-full">
            <Map
              segments={segments}
              vehicles={vehicles}
              reports={reports}
              selectedSegment={selectedSegment}
              onSelectSegment={setSelectedSegment}
              onTriggerQuantum={handleTriggerQuantum}
              quantumResult={quantumResult}
              t={t}
            />
          </div>

          {/* Interactive Rainfall Simulator */}
          <RainfallSimulator
            currentOffset={currentRainfallOffset}
            onSimulate={handleSimulateRainfall}
            t={t}
          />
        </div>

        {/* Right Column: Multi-Inspector Suite (SHAP / Elevation / Physics / IVR) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Sub-Tabs Switcher */}
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl grid grid-cols-4 gap-1 text-[11px] font-semibold text-center">
            <button
              onClick={() => setActiveSubTab('shap')}
              className={`py-1.5 rounded-lg transition-all ${
                activeSubTab === 'shap' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              SHAP AI
            </button>
            <button
              onClick={() => setActiveSubTab('elevation')}
              className={`py-1.5 rounded-lg transition-all ${
                activeSubTab === 'elevation' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Elevation
            </button>
            <button
              onClick={() => setActiveSubTab('physics')}
              className={`py-1.5 rounded-lg transition-all ${
                activeSubTab === 'physics' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Physics FoS
            </button>
            <button
              onClick={() => setActiveSubTab('ivr')}
              className={`py-1.5 rounded-lg transition-all ${
                activeSubTab === 'ivr' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              IVR Voice
            </button>
          </div>

          {/* Tab 1: SHAP Inspector */}
          {activeSubTab === 'shap' && (
            selectedSegment ? (
              <SHAPDrawer
                segment={selectedSegment}
                onClose={() => setSelectedSegment(null)}
                onTriggerQuantum={handleTriggerQuantum}
                t={t}
              />
            ) : (
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl text-center text-xs text-slate-400">
                Click any road segment on the map to inspect its real-time SHAP hazard decomposition.
              </div>
            )
          )}

          {/* Tab 2: NASA SRTM Elevation Profile */}
          {activeSubTab === 'elevation' && (
            <ElevationProfile segment={selectedSegment || segments[0]} />
          )}

          {/* Tab 3: Geotechnical Physics & Mathew Curve */}
          {activeSubTab === 'physics' && (
            <PhysicsInspector segment={selectedSegment || segments[0]} />
          )}

          {/* Tab 4: IVR Voice Helpline Studio */}
          {activeSubTab === 'ivr' && (
            <IVRStudio onReportPinned={(rep) => setReports(prev => [rep, ...prev])} />
          )}

          {/* Real-time Alerts Feed */}
          <AlertFeed alerts={alerts} />

          {/* Logistics Vehicle Fleet Tracker */}
          <VehicleTracker vehicles={vehicles} t={t} />

        </div>

      </div>

      {/* Corridor Overview Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-sm text-white">{t.dashboard.corridorsTitle} &mdash; {selectedDistrict} Mesh</h3>
            <p className="text-xs text-slate-400">Real-time risk scoring, slope angles, and one-click quantum detour formulation</p>
          </div>
          <button
            onClick={() => fetchDistrictData(selectedDistrict)}
            className="flex items-center space-x-1 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors text-slate-200 border border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh District Data</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Corridor Name</th>
                <th className="p-3">Road Class</th>
                <th className="p-3">Slope Angle</th>
                <th className="p-3">Altitude ASL</th>
                <th className="p-3">Current Rainfall</th>
                <th className="p-3">Composite Risk</th>
                <th className="p-3">Transit Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono">
              {segments.map((s) => {
                const isFlagged = s.is_flagged || s.current_risk_score >= 0.70;
                return (
                  <tr 
                    key={s.osm_way_id || s._id} 
                    className={`hover:bg-slate-800/50 transition-colors ${selectedSegment?.osm_way_id === s.osm_way_id ? 'bg-slate-800/40' : ''}`}
                  >
                    <td className="p-3 font-sans font-medium text-white flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${isFlagged ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
                      <span>{s.name}</span>
                    </td>
                    <td className="p-3 uppercase text-slate-300">{s.road_class}</td>
                    <td className="p-3 text-slate-300">{s.slope_deg}&deg;</td>
                    <td className="p-3 text-slate-300">{s.elevation_m || 1132}m</td>
                    <td className="p-3 text-slate-300">{s.current_rainfall_mm || s.baseline_rainfall_mm} mm</td>
                    <td className="p-3 font-bold">
                      <span className={isFlagged ? 'text-red-400' : 'text-emerald-400'}>
                        {(s.current_risk_score * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3 font-sans">
                      {isFlagged ? (
                        <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] px-2 py-0.5 rounded font-bold">
                          FLAGGED HAZARD
                        </span>
                      ) : (
                        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded">
                          TRANSIT CLEAR
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right font-sans space-x-2">
                      <button
                        onClick={() => setSelectedSegment(s)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg text-[11px] transition-colors border border-slate-700"
                      >
                        Inspect
                      </button>
                      <button
                        onClick={() => handleTriggerQuantum(s)}
                        className="bg-purple-600/90 hover:bg-purple-500 text-white px-2.5 py-1 rounded-lg text-[11px] transition-colors inline-flex items-center space-x-1 shadow"
                      >
                        <Atom className="w-3 h-3" />
                        <span>QUBO Detour</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quantum vs Classical Modal */}
      {showQuantumModal && quantumResult && (
        <QuantumViewer
          result={quantumResult}
          onClose={() => setShowQuantumModal(false)}
          t={t}
        />
      )}

      {/* Crisis Mobilization Modal */}
      {showCrisisModal && crisisData && (
        <CrisisModal
          crisisData={crisisData}
          onClose={() => setShowCrisisModal(false)}
        />
      )}

    </div>
  );
}
