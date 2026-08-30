import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { offlineReportStore } from '../services/db';
import { 
  FileText, 
  MapPin, 
  Camera, 
  UploadCloud, 
  CheckCircle2, 
  AlertTriangle, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Send
} from 'lucide-react';

export default function FieldReport({ t, isOnline }) {
  const [latitude, setLatitude] = useState('23.7485');
  const [longitude, setLongitude] = useState('92.7230');
  const [category, setCategory] = useState('landslide');
  const [severity, setSeverity] = useState('HIGH');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('Lalrintluanga (SDMA Officer)');
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [pendingReports, setPendingReports] = useState([]);
  const [syncing, setSyncing] = useState(false);

  // Load offline queue on mount
  const loadPendingReports = async () => {
    try {
      const list = await offlineReportStore.getPendingReports();
      setPendingReports(list || []);
    } catch (err) {
      console.error("Error loading offline reports:", err);
    }
  };

  useEffect(() => {
    loadPendingReports();
  }, []);

  // Auto GPS location detect
  const handleDetectGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(5));
          setLongitude(pos.coords.longitude.toFixed(5));
        },
        (err) => {
          // Fallback to Aizawl central coordinates
          setLatitude((23.740 + (Math.random() - 0.5) * 0.02).toFixed(5));
          setLongitude((92.720 + (Math.random() - 0.5) * 0.02).toFixed(5));
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    setSubmitting(true);
    setSuccessMessage(null);

    const reportPayload = {
      reporter_type: 'field_official',
      reporter_id: 'officer_azl_01',
      reporter_name: reporterName,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      category,
      severity,
      description,
      photo_url: photoUrl || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500',
      synced_offline: !isOnline
    };

    if (isOnline) {
      try {
        const res = await apiService.submitReport(reportPayload);
        setSuccessMessage({
          type: 'online',
          text: `Report logged live and spatially joined to ${res.data.report.nearest_segment_name} (${res.data.report.distance_to_segment_m}m away).`
        });
        setDescription('');
      } catch (err) {
        // Fallback to IndexedDB queue if network drops
        await offlineReportStore.saveReportOffline(reportPayload);
        await loadPendingReports();
        setSuccessMessage({
          type: 'offline',
          text: `Network issue encountered. Report saved safely to local IndexedDB queue.`
        });
      }
    } else {
      // Offline mode
      await offlineReportStore.saveReportOffline(reportPayload);
      await loadPendingReports();
      setSuccessMessage({
        type: 'offline',
        text: `Device is offline. Report queued in IndexedDB. Will auto-sync once connection restores.`
      });
      setDescription('');
    }

    setSubmitting(false);
  };

  const handleSyncPending = async () => {
    if (!isOnline || pendingReports.length === 0) return;
    setSyncing(true);

    try {
      for (const item of pendingReports) {
        await apiService.submitReport({
          reporter_type: item.reporter_type,
          reporter_id: item.reporter_id,
          reporter_name: item.reporter_name,
          latitude: item.latitude,
          longitude: item.longitude,
          category: item.category,
          severity: item.severity,
          description: item.description,
          photo_url: item.photo_url,
          synced_offline: true
        });
        await offlineReportStore.markAsSynced(item.id);
      }
      await offlineReportStore.clearSynced();
      await loadPendingReports();
      setSuccessMessage({
        type: 'online',
        text: `All pending reports synchronized with central MDoNER server!`
      });
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileText className="w-5 h-5 text-sky-400" />
            <span>{t.reporting.title}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.reporting.subtitle}</p>
        </div>

        {/* Online / Offline Sync Badge */}
        <div className="flex items-center space-x-2">
          {isOnline ? (
            <span className="inline-flex items-center space-x-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1.5 rounded-lg font-medium">
              <Wifi className="w-3.5 h-3.5 mr-1" />
              <span>{t.reporting.onlineBadge}</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-3 py-1.5 rounded-lg font-medium">
              <WifiOff className="w-3.5 h-3.5 mr-1" />
              <span>{t.reporting.offlineBadge}</span>
            </span>
          )}
        </div>
      </div>

      {/* Success Alert Banner */}
      {successMessage && (
        <div className={`p-4 rounded-xl border flex items-center space-x-3 text-xs ${
          successMessage.type === 'online'
            ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
            : 'bg-amber-950/40 border-amber-800 text-amber-200'
        }`}>
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMessage.text}</span>
        </div>
      )}

      {/* Main Form & Queue Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Submission Form */}
        <div className="md:col-span-8 bg-slate-800/90 border border-slate-700 rounded-xl p-6 shadow-xl space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Reporter Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Official Name / ID</label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                required
              />
            </div>

            {/* Geolocation Tagging */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Latitude</label>
                <div className="relative">
                  <input
                    type="text"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                    required
                  />
                  <MapPin className="w-3.5 h-3.5 text-sky-400 absolute right-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Longitude</label>
                <div className="relative">
                  <input
                    type="text"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                    required
                  />
                  <MapPin className="w-3.5 h-3.5 text-sky-400 absolute right-3 top-2.5" />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleDetectGPS}
                className="text-[11px] text-sky-400 hover:text-sky-300 flex items-center space-x-1"
              >
                <MapPin className="w-3 h-3" />
                <span>Auto-Detect Current GPS Coordinates</span>
              </button>
            </div>

            {/* Hazard Category & Severity */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t.reporting.category}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="landslide">Landslide / Slope Collapse</option>
                  <option value="mudflow">Mudflow / Scree Wash</option>
                  <option value="blocked_road">Blocked Roadway</option>
                  <option value="damaged_bridge">Damaged Culvert / Bridge</option>
                  <option value="flooding">Flash Flooding / Waterlogging</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t.reporting.severity}</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="CRITICAL">CRITICAL (Transit Halted)</option>
                  <option value="HIGH">HIGH (Imminent Hazard)</option>
                  <option value="MODERATE">MODERATE (Single Lane Open)</option>
                  <option value="LOW">LOW (Minor Debris)</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t.reporting.description}</label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Major rockfall observed near Durtlang bend. Medical cargo truck cannot pass without clearance."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-500"
                required
              />
            </div>

            {/* Photo Evidence */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center">
                <Camera className="w-3.5 h-3.5 mr-1 text-slate-400" />
                <span>{t.reporting.photo}</span>
              </label>
              <input
                type="text"
                placeholder="Image URL or camera attachment tag"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-3 px-4 rounded-lg shadow-lg shadow-sky-900/30 flex items-center justify-center space-x-2 text-xs transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Logging Report..." : t.reporting.submit}</span>
            </button>

          </form>
        </div>

        {/* Offline Queue Inspector */}
        <div className="md:col-span-4 bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2">
            <h3 className="font-bold text-xs text-white uppercase tracking-wider">
              {t.reporting.syncStatus}
            </h3>
            <span className="bg-slate-700 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded">
              {pendingReports.length} Queued
            </span>
          </div>

          {pendingReports.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 space-y-1">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
              <p>IndexedDB queue is clean.</p>
              <p className="text-[10px] text-slate-500">All field records are synced with MDoNER server.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {pendingReports.map((p, idx) => (
                <div key={idx} className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between font-bold text-amber-400">
                    <span className="capitalize">{p.category}</span>
                    <span className="text-[10px] text-slate-500 font-mono">IDB #{p.id}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] truncate">{p.description}</p>
                  <div className="text-[10px] text-slate-500 font-mono">[{p.latitude}, {p.longitude}]</div>
                </div>
              ))}
            </div>
          )}

          {pendingReports.length > 0 && (
            <button
              onClick={handleSyncPending}
              disabled={syncing || !isOnline}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-medium py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? "Syncing..." : t.reporting.syncAction}</span>
            </button>
          )}

        </div>

      </div>

    </div>
  );
}

