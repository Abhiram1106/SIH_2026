const mongoose = require('mongoose');

const FieldReportSchema = new mongoose.Schema({
  reporter_type: { 
    type: String, 
    enum: ['field_official', 'ivr', 'citizen_app'], 
    default: 'field_official' 
  },
  reporter_id: { type: String, default: "officer_azl_01" },
  reporter_name: { type: String, default: "Field Official (Aizawl)" },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true
    }
  },
  nearest_segment_id: { type: String }, // Links to RoadSegment osm_way_id or _id
  nearest_segment_name: { type: String },
  distance_to_segment_m: { type: Number },
  category: { 
    type: String, 
    enum: ['blocked_road', 'damaged_bridge', 'landslide', 'mudflow', 'flooding', 'other'], 
    default: 'landslide' 
  },
  severity: {
    type: String,
    enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    default: 'HIGH'
  },
  description: { type: String, required: true },
  photo_url: { type: String },
  synced_offline: { type: Boolean, default: false },
  verified_by_authority: { type: Boolean, default: true },
  submitted_at: { type: Date, default: Date.now }
}, { timestamps: true });

FieldReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.FieldReport || mongoose.model('FieldReport', FieldReportSchema);

