const mongoose = require('mongoose');

const RoadSegmentSchema = new mongoose.Schema({
  osm_way_id: { type: String, required: true, unique: true, index: true },
  name: { type: String, default: "Unnamed Road" },
  district: { type: String, default: "Aizawl", index: true },
  road_class: { type: String, enum: ["primary", "secondary", "tertiary"], default: "secondary" },
  geometry: {
    type: {
      type: String,
      enum: ['LineString'],
      required: true
    },
    coordinates: {
      type: [[Number]], // [[lng, lat], ...]
      required: true
    }
  },
  slope_deg: { type: Number, default: 25.0 },
  historical_landslide_density: { type: Number, default: 0.5 },
  baseline_rainfall_mm: { type: Number, default: 10.0 },
  current_rainfall_mm: { type: Number, default: 10.0 },
  length_km: { type: Number, default: 3.0 },
  current_risk_score: { type: Number, default: 0.0, min: 0.0, max: 1.0 },
  risk_factors: {
    rainfall_norm: { type: Number, default: 0.0 },
    slope_norm: { type: Number, default: 0.0 },
    landslide_density_norm: { type: Number, default: 0.0 }
  },
  shap_attribution: {
    rainfall_pct: { type: Number, default: 0.0 },
    slope_pct: { type: Number, default: 0.0 },
    landslide_history_pct: { type: Number, default: 0.0 }
  },
  is_flagged: { type: Boolean, default: false, index: true },
  last_scored_at: { type: Date, default: Date.now },
  flag_history: [
    {
      flagged_at: { type: Date, default: Date.now },
      unflagged_at: { type: Date },
      trigger_score: { type: Number }
    }
  ]
}, { timestamps: true });

RoadSegmentSchema.index({ geometry: '2dsphere' });
RoadSegmentSchema.index({ district: 1, is_flagged: 1 });

module.exports = mongoose.models.RoadSegment || mongoose.model('RoadSegment', RoadSegmentSchema);

