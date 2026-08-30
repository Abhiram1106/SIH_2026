const { inMemoryStore, isConnected } = require('../config/db');
const QuantumJob = require('../models/QuantumJob');
const mlService = require('../services/mlService');
const simulationService = require('../services/simulationService');

// Predefined candidate detour corridors for Aizawl
const getCandidateRoutesForSegment = (segmentId) => {
  if (segmentId === "way_azl_nh54_01" || segmentId === "way_azl_durtlang_02") {
    return [
      {
        route_id: "rt_opt_east_bypass",
        name: "East Aizawl Bypass (Zemabawk - Armed Veng Corridor)",
        cumulative_risk: 0.28,
        distance_km: 5.8,
        estimated_time_min: 14,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7315, 23.7542],
            [92.7460, 23.7580],
            [92.7410, 23.7440],
            [92.7490, 23.7710]
          ]
        }
      },
      {
        route_id: "rt_opt_direct_durtlang",
        name: "Direct Durtlang Ridge Lifeline (High Risk)",
        cumulative_risk: 0.89,
        distance_km: 4.2,
        estimated_time_min: 10,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7315, 23.7542],
            [92.7375, 23.7680],
            [92.7490, 23.7710]
          ]
        }
      },
      {
        route_id: "rt_opt_chanmari_link",
        name: "Chanmari - Laipuitlang Lower Bypass",
        cumulative_risk: 0.42,
        distance_km: 6.4,
        estimated_time_min: 18,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7315, 23.7542],
            [92.7280, 23.7470],
            [92.7392, 23.7620],
            [92.7490, 23.7710]
          ]
        }
      }
    ];
  } else if (segmentId === "way_azl_sairang_03" || segmentId === "way_azl_tanhril_09") {
    return [
      {
        route_id: "rt_opt_west_relief",
        name: "West Relief Bypass (Chawnpui - Luangmual Valley)",
        cumulative_risk: 0.22,
        distance_km: 7.2,
        estimated_time_min: 16,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7120, 23.7380],
            [92.7050, 23.7480],
            [92.6980, 23.7550],
            [92.6850, 23.7630]
          ]
        }
      },
      {
        route_id: "rt_opt_direct_sairang",
        name: "Direct Sairang Cliffside (Flagged Hazard)",
        cumulative_risk: 0.84,
        distance_km: 4.6,
        estimated_time_min: 9,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7120, 23.7380],
            [92.6990, 23.7490],
            [92.6850, 23.7630]
          ]
        }
      },
      {
        route_id: "rt_opt_tanhril_arterial",
        name: "Tanhril - MZU Outer Radial",
        cumulative_risk: 0.38,
        distance_km: 8.1,
        estimated_time_min: 19,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7120, 23.7380],
            [92.6920, 23.7320],
            [92.6850, 23.7630]
          ]
        }
      }
    ];
  } else {
    return [
      {
        route_id: "rt_opt_arterial_east",
        name: "East Ridge Alternate Bypass",
        cumulative_risk: 0.31,
        distance_km: 5.2,
        estimated_time_min: 13,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7240, 23.7430],
            [92.7340, 23.7320],
            [92.7160, 23.7220]
          ]
        }
      },
      {
        route_id: "rt_opt_spine_direct",
        name: "Direct Central Urban Line (High Hazard)",
        cumulative_risk: 0.79,
        distance_km: 3.5,
        estimated_time_min: 8,
        geometry: {
          type: "LineString",
          coordinates: [
            [92.7240, 23.7430],
            [92.7190, 23.7340],
            [92.7160, 23.7220]
          ]
        }
      }
    ];
  }
};

const solveAlternateRoute = async (req, res) => {
  try {
    const { segment_id, alpha_risk = 0.65, beta_dist = 0.35 } = req.body;
    
    const segment = inMemoryStore.roadSegments.find(s => s.osm_way_id === segment_id || s._id === segment_id) || inMemoryStore.roadSegments[0];
    const candidateRoutes = getCandidateRoutesForSegment(segment.osm_way_id);

    // Solve using D-Wave QUBO Optimizer
    const solution = await mlService.solveQuantumRoute(candidateRoutes, alpha_risk, beta_dist);

    const quantumJobRecord = {
      _id: `qjob_${Date.now()}`,
      segment_id: segment.osm_way_id,
      segment_name: segment.name,
      ...solution,
      submitted_at: new Date().toISOString()
    };

    if (isConnected()) {
      try {
        await QuantumJob.create(quantumJobRecord);
      } catch (err) {
        console.error("[Quantum] MongoDB error:", err.message);
      }
    }
    inMemoryStore.quantumJobs.unshift(quantumJobRecord);

    // Auto-update simulated vehicle rerouting if assigned
    const selectedRouteObj = candidateRoutes.find(r => r.route_id === solution.selected_route_id);
    if (selectedRouteObj) {
      simulationService.rerouteVehicle("FOOD-AZL-04", selectedRouteObj.name, selectedRouteObj.geometry.coordinates[1]);
    }

    res.json({
      status: "success",
      segment: {
        id: segment.osm_way_id,
        name: segment.name,
        current_risk_score: segment.current_risk_score
      },
      ...solution
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getQuantumJobHistory = async (req, res) => {
  try {
    if (isConnected()) {
      try {
        const jobs = await QuantumJob.find().sort({ submitted_at: -1 }).limit(20);
        if (jobs.length > 0) return res.json({ total: jobs.length, jobs });
      } catch (err) {}
    }
    res.json({
      total: inMemoryStore.quantumJobs.length,
      jobs: inMemoryStore.quantumJobs
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  solveAlternateRoute,
  getQuantumJobHistory
};

