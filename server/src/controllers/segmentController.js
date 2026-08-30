const { inMemoryStore, isConnected } = require('../config/db');
const RoadSegment = require('../models/RoadSegment');
const mlService = require('../services/mlService');
const alertService = require('../services/alertService');

let currentRainfallOffset = 0.0;
let riskThreshold = 0.70;

const getDistricts = (req, res) => {
  res.json({
    total_districts: inMemoryStore.districts.length,
    districts: inMemoryStore.districts
  });
};

const getSegments = async (req, res) => {
  try {
    const district = req.query.district || 'Aizawl';
    let segments = [];

    if (isConnected()) {
      segments = await RoadSegment.find({ district });
      if (segments.length === 0) {
        segments = inMemoryStore.roadSegments.filter(s => s.district?.toLowerCase() === district.toLowerCase());
      }
    } else {
      segments = inMemoryStore.roadSegments.filter(s => s.district?.toLowerCase() === district.toLowerCase());
    }

    res.json({
      district,
      total_segments: segments.length,
      flagged_count: segments.filter(s => s.is_flagged || s.current_risk_score >= riskThreshold).length,
      current_rainfall_offset_mm: currentRainfallOffset,
      risk_threshold: riskThreshold,
      segments
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSegmentSHAP = async (req, res) => {
  try {
    const { id } = req.params;
    let seg = null;

    if (isConnected()) {
      seg = await RoadSegment.findOne({ $or: [{ osm_way_id: id }, { _id: id }] });
    }
    if (!seg) {
      seg = inMemoryStore.roadSegments.find(s => s.osm_way_id === id || s._id === id);
    }

    if (!seg) {
      return res.status(404).json({ error: "Road segment not found" });
    }

    res.json({
      segment_id: seg.osm_way_id || seg._id,
      name: seg.name,
      district: seg.district,
      elevation_m: seg.elevation_m || 1132,
      current_risk_score: seg.current_risk_score,
      is_flagged: seg.is_flagged || seg.current_risk_score >= riskThreshold,
      risk_factors: seg.risk_factors,
      shap_attribution: seg.shap_attribution,
      explanation: `Segment risk is ${(seg.current_risk_score * 100).toFixed(1)}%. Primary driving hazard is ${
        seg.shap_attribution.rainfall_pct > seg.shap_attribution.slope_pct ? 'Precipitation/Rainfall' : 'Steep Topographical Slope'
      } (${Math.max(seg.shap_attribution.rainfall_pct, seg.shap_attribution.slope_pct)}% contribution).`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const simulateRainfall = async (req, res) => {
  try {
    const { rainfall_offset_mm = 0.0, district = 'Aizawl' } = req.body;
    currentRainfallOffset = parseFloat(rainfall_offset_mm);

    let rawSegments = inMemoryStore.roadSegments;
    const scored = await mlService.scoreNetwork(rawSegments, currentRainfallOffset);

    // Update in-memory store and check for newly flagged corridors
    inMemoryStore.roadSegments = scored.map(s => {
      const wasFlagged = s.is_flagged;
      const isNowFlagged = s.risk_score >= riskThreshold;

      if (!wasFlagged && isNowFlagged) {
        alertService.dispatchAlert({
          segment_id: s.osm_way_id,
          segment_name: s.name,
          district: s.district,
          risk_score: s.risk_score,
          location_description: `Hazard threshold crossed: ${s.name}`,
          recommended_alternate_route: "Requesting D-Wave QUBO bypass calculation...",
          shap_summary: `Rainfall ${s.shap_attribution?.rainfall_pct}% | Slope ${s.shap_attribution?.slope_pct}%`
        });
      }

      return {
        ...s,
        current_risk_score: s.risk_score,
        is_flagged: isNowFlagged,
        last_scored_at: new Date().toISOString()
      };
    });

    const districtSegments = inMemoryStore.roadSegments.filter(s => s.district?.toLowerCase() === district.toLowerCase());

    res.json({
      status: "success",
      message: `Simulated rainfall updated by +${currentRainfallOffset} mm/h.`,
      rainfall_offset_mm: currentRainfallOffset,
      district,
      total_segments: districtSegments.length,
      flagged_segments: districtSegments.filter(s => s.is_flagged).length,
      segments: districtSegments
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateThreshold = async (req, res) => {
  const { threshold } = req.body;
  if (threshold && threshold >= 0.1 && threshold <= 0.95) {
    riskThreshold = parseFloat(threshold);
    inMemoryStore.roadSegments.forEach(s => {
      s.is_flagged = s.current_risk_score >= riskThreshold;
    });
    return res.json({ status: "success", new_threshold: riskThreshold });
  }
  res.status(400).json({ error: "Invalid threshold value (must be between 0.1 and 0.95)" });
};

module.exports = {
  getDistricts,
  getSegments,
  getSegmentSHAP,
  simulateRainfall,
  updateThreshold
};
