const express = require('express');
const router = express.Router();
const axios = require('axios');

const segmentController = require('../controllers/segmentController');
const reportController = require('../controllers/reportController');
const quantumController = require('../controllers/quantumController');
const backtestController = require('../controllers/backtestController');
const simulationController = require('../controllers/simulationController');
const alertController = require('../controllers/alertController');
const crisisEngine = require('../services/crisisEngine');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

// Multi-District & Road Segments
router.get('/districts', segmentController.getDistricts);
router.get('/segments', segmentController.getSegments);
router.get('/segments/:id/shap', segmentController.getSegmentSHAP);
router.post('/segments/simulate-rainfall', segmentController.simulateRainfall);
router.post('/admin/threshold', segmentController.updateThreshold);

// Field Reports & IVR Voice Studio
router.post('/reports', reportController.submitReport);
router.get('/reports', reportController.getReports);
router.post('/ivr/simulate', reportController.simulateIVRCall);
router.post('/reports/ivr-callback', reportController.handleIVRCallback);

// Quantum Route Optimization
router.post('/quantum/solve', quantumController.solveAlternateRoute);
router.get('/quantum/jobs', quantumController.getQuantumJobHistory);

// Geotechnical Physics Proxies
router.post('/physics/fos', async (req, res) => {
  try {
    const r = await axios.post(`${ML_SERVICE_URL}/physics/fos`, req.body);
    res.json(r.data);
  } catch (err) {
    // Fallback infinite slope FoS formula
    const slope = req.body.slope_deg || 35.0;
    const rain = req.body.rainfall_24h_mm || 50.0;
    const fos = Math.max(0.4, 2.5 - (slope / 45.0) - (rain / 90.0));
    res.json({
      factor_of_safety: parseFloat(fos.toFixed(3)),
      stability_state: fos < 1.0 ? "CRITICAL_UNSTABLE" : (fos <= 1.3 ? "MARGINAL_EQUILIBRIUM" : "STABLE"),
      hazard_level: fos < 1.0 ? "EMERGENCY" : "SAFE"
    });
  }
});

router.post('/physics/mathew-curve', async (req, res) => {
  try {
    const r = await axios.post(`${ML_SERVICE_URL}/physics/mathew-curve`, req.body);
    res.json(r.data);
  } catch (err) {
    const d = req.body.duration_hours || 24;
    const i_crit = parseFloat((14.82 * Math.pow(d, -0.39)).toFixed(2));
    res.json({
      duration_hours: d,
      critical_threshold_intensity_mm_h: i_crit,
      current_intensity_mm_h: req.body.current_intensity_mm_h || 10.0,
      is_threshold_breached: (req.body.current_intensity_mm_h || 10.0) >= i_crit
    });
  }
});

// Crisis Mobilization Trigger
router.post('/crisis/trigger', async (req, res) => {
  try {
    const crisisReport = await crisisEngine.triggerCycloneCrisis();
    res.json(crisisReport);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Backtesting & Validation
router.get('/backtest/aizawl', backtestController.getAizawlBacktest);

// Simulated Fleet Telemetry
router.get('/simulation/vehicles', simulationController.getVehicles);
router.post('/simulation/scenario', simulationController.updateScenario);

// Alerts Feed
router.get('/alerts', alertController.getAlerts);

module.exports = router;
