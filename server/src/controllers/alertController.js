const alertService = require('../services/alertService');

const getAlerts = async (req, res) => {
  try {
    const alerts = await alertService.getRecentAlerts(30);
    res.json({
      total: alerts.length,
      alerts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAlerts
};

