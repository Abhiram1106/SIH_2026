const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  segment_id: { type: String, required: true },
  segment_name: { type: String },
  district: { type: String, default: "Aizawl" },
  channel: { 
    type: String, 
    enum: ['sms', 'app_notification', 'ivr_broadcast'], 
    default: 'app_notification' 
  },
  recipients: [{ type: String }],
  severity: { type: String, enum: ['WARNING', 'CRITICAL', 'EMERGENCY'], default: 'CRITICAL' },
  payload: {
    risk_score: Number,
    location_description: String,
    recommended_alternate_route: String,
    shap_summary: String
  },
  twilio_message_sid: { type: String },
  status: { type: String, default: 'DISPATCHED' },
  sent_at: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.Alert || mongoose.model('Alert', AlertSchema);

