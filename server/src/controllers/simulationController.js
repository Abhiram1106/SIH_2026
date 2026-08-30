const simulationService = require('../services/simulationService');

const getVehicles = (req, res) => {
  res.json({
    disclosure: "Simulated — Demo Only. No live government GPS feed exists; production path integrates with state transport telemetry.",
    is_simulated: true,
    total_vehicles: simulationService.getVehicles().length,
    vehicles: simulationService.getVehicles()
  });
};

const updateScenario = (req, res) => {
  const { rainfall_offset_mm } = req.body;
  const result = simulationService.setRainfallScenario(parseFloat(rainfall_offset_mm || 0));
  res.json(result);
};

module.exports = {
  getVehicles,
  updateScenario
};

