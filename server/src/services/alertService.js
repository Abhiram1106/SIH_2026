const Alert = require('../models/Alert');
const { inMemoryStore, isConnected } = require('../config/db');

class AlertService {
  constructor() {
    this.io = null;
  }

  setSocketIO(io) {
    this.io = io;
  }

  async dispatchAlert({ segment_id, segment_name, district = "Aizawl", risk_score, location_description, recommended_alternate_route, shap_summary }) {
    const alertData = {
      _id: `alt_${Date.now()}`,
      segment_id,
      segment_name,
      district,
      channel: 'app_notification',
      severity: risk_score >= 0.85 ? 'EMERGENCY' : 'CRITICAL',
      payload: {
        risk_score,
        location_description: location_description || `High hazard probability detected along ${segment_name}`,
        recommended_alternate_route: recommended_alternate_route || "Alternate quantum corridor computed",
        shap_summary: shap_summary || "Driven by heavy rainfall and steep slope angle"
      },
      recipients: ["District Magistrate Office", "Disaster Response Team (Aizawl)", "FCS&CA Fleet Controller"],
      status: "DISPATCHED",
      sent_at: new Date().toISOString()
    };

    if (isConnected()) {
      try {
        await Alert.create(alertData);
      } catch (err) {
        console.error("[Alert] MongoDB error:", err.message);
      }
    } else {
      inMemoryStore.alerts.unshift(alertData);
    }

    if (this.io) {
      this.io.emit('new_alert', alertData);
    }

    console.log(`[ALERT DISPATCHED] ${alertData.severity}: ${segment_name} (Risk: ${risk_score})`);
    return alertData;
  }

  async getRecentAlerts(limit = 20) {
    if (isConnected()) {
      try {
        return await Alert.find().sort({ sent_at: -1 }).limit(limit);
      } catch (err) {
        return inMemoryStore.alerts.slice(0, limit);
      }
    }
    return inMemoryStore.alerts.slice(0, limit);
  }
}

module.exports = new AlertService();

