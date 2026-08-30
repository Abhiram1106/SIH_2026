// Synthetic vehicle movement simulation along real Aizawl corridors
// Complies with Constraint C-2 / FR-7: Explicit disclosure on all simulated telemetry

class SimulationService {
  constructor() {
    this.vehicles = [
      {
        vehicle_id: "MED-AZL-01",
        name: "Civil Hospital Medical Supply Carrier",
        cargo_type: "Emergency Medicines & IV Fluids",
        driver_name: "Lalramhluna (Simulated)",
        status: "EN_ROUTE",
        is_simulated: true,
        disclosure: "Simulated — Demo Only",
        speed_kmh: 32,
        route_name: "Vaivakawn to Sairang Airport Corridor",
        assigned_segment_ids: ["way_azl_sairang_03", "way_azl_tanhril_09"],
        current_coordinates: [92.7120, 23.7380],
        path_progress: 0.15,
        destination: "Lengpui Air Cargo Center",
        last_updated: new Date().toISOString()
      },
      {
        vehicle_id: "FOOD-AZL-04",
        name: "FCS&CA Food Grain Convoy #4",
        cargo_type: "Essential Rice & Pulses",
        driver_name: "Zothansanga (Simulated)",
        status: "EN_ROUTE",
        is_simulated: true,
        disclosure: "Simulated — Demo Only",
        speed_kmh: 28,
        route_name: "NH-54 Bawngkawn - Thuampui Lifeline",
        assigned_segment_ids: ["way_azl_nh54_01", "way_azl_durtlang_02"],
        current_coordinates: [92.7350, 23.7585],
        path_progress: 0.40,
        destination: "Thuampui Central Godown",
        last_updated: new Date().toISOString()
      },
      {
        vehicle_id: "SDRF-AZL-09",
        name: "State Disaster Management Quick Response Unit",
        cargo_type: "Rescue Equipment & Satellite Comm",
        driver_name: "Malsawmtluanga (Simulated)",
        status: "PATROL",
        is_simulated: true,
        disclosure: "Simulated — Demo Only",
        speed_kmh: 40,
        route_name: "Central Aizawl Ridge Route",
        assigned_segment_ids: ["way_azl_central_04", "way_azl_zarkawt_05"],
        current_coordinates: [92.7220, 23.7390],
        path_progress: 0.65,
        destination: "Kulikawn SDRF Post",
        last_updated: new Date().toISOString()
      }
    ];

    this.rainfallOffset = 0.0;
  }

  getVehicles() {
    return this.vehicles;
  }

  updateVehiclePositions() {
    this.vehicles = this.vehicles.map(v => {
      let progress = v.path_progress + 0.05;
      if (progress > 1.0) progress = 0.0;
      
      // Interpolate slightly around coordinates
      const deltaLng = (Math.random() - 0.5) * 0.0012;
      const deltaLat = (Math.random() - 0.5) * 0.0012;

      return {
        ...v,
        path_progress: parseFloat(progress.toFixed(3)),
        current_coordinates: [
          parseFloat((v.current_coordinates[0] + deltaLng).toFixed(5)),
          parseFloat((v.current_coordinates[1] + deltaLat).toFixed(5))
        ],
        last_updated: new Date().toISOString()
      };
    });
    return this.vehicles;
  }

  rerouteVehicle(vehicleId, newRouteName, newCoordinates) {
    const v = this.vehicles.find(item => item.vehicle_id === vehicleId);
    if (v) {
      v.status = "REROUTED_BY_QUANTUM_OPTIMIZER";
      v.route_name = newRouteName;
      if (newCoordinates) {
        v.current_coordinates = newCoordinates;
      }
      v.last_updated = new Date().toISOString();
    }
    return v;
  }

  setRainfallScenario(offsetMm) {
    this.rainfallOffset = offsetMm;
    return {
      rainfall_offset_mm: this.rainfallOffset,
      simulated_at: new Date().toISOString()
    };
  }
}

module.exports = new SimulationService();

