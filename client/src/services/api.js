import axios from 'axios';
import { io } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_BASE_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const initSocket = () => {
  return io(SOCKET_BASE_URL, {
    transports: ['websocket', 'polling']
  });
};

export const apiService = {
  // Multi-District & Road Segments
  getDistricts: () => apiClient.get('/districts'),
  getSegments: (district = 'Aizawl') => apiClient.get(`/segments?district=${district}`),
  getSegmentSHAP: (segmentId) => apiClient.get(`/segments/${segmentId}/shap`),
  simulateRainfall: (rainfallOffsetMm, district = 'Aizawl') => 
    apiClient.post('/segments/simulate-rainfall', { rainfall_offset_mm: rainfallOffsetMm, district }),
  updateThreshold: (threshold) => apiClient.post('/admin/threshold', { threshold }),

  // Field Reports & IVR Voice Studio
  submitReport: (reportData) => apiClient.post('/reports', reportData),
  getReports: () => apiClient.get('/reports'),
  simulateIVRCall: (callData) => apiClient.post('/ivr/simulate', callData),

  // Quantum Optimization
  solveQuantumRoute: (segmentId, alpha = 0.65, beta = 0.35) => 
    apiClient.post('/quantum/solve', { segment_id: segmentId, alpha_risk: alpha, beta_dist: beta }),
  getQuantumJobs: () => apiClient.get('/quantum/jobs'),

  // Geotechnical Physics Engine
  getFactorOfSafety: (slopeDeg, rainfallMm) => apiClient.post('/physics/fos', { slope_deg: slopeDeg, rainfall_24h_mm: rainfallMm }),
  getMathewCurve: (durationHours, intensityMmH) => apiClient.post('/physics/mathew-curve', { duration_hours: durationHours, current_intensity_mm_h: intensityMmH }),

  // Crisis Mobilization
  triggerCycloneCrisis: () => apiClient.post('/crisis/trigger'),

  // Backtest
  getAizawlBacktest: (threshold = 0.70) => apiClient.get(`/backtest/aizawl?threshold=${threshold}`),

  // Simulation Vehicles
  getVehicles: () => apiClient.get('/simulation/vehicles'),

  // Alerts
  getAlerts: () => apiClient.get('/alerts')
};
