const mongoose = require('mongoose');

const QuantumJobSchema = new mongoose.Schema({
  segment_id: { type: String, required: true },
  segment_name: { type: String },
  dwave_job_id: { type: String, required: true },
  solver_name: { type: String, default: "D-Wave SimulatedAnnealingSampler" },
  candidate_routes: [
    {
      route_id: String,
      name: String,
      cumulative_risk: Number,
      distance_km: Number,
      estimated_time_min: Number,
      cost_metric: Number,
      is_quantum_optimal: Boolean,
      is_classical_optimal: Boolean
    }
  ],
  qubo_problem: { type: Object },
  solve_time_ms: { type: Number, default: 0 },
  returned_energy: { type: Number, default: 0.0 },
  selected_route_id: { type: String },
  classical_best_route_id: { type: String },
  fallback_used: { type: Boolean, default: false },
  submitted_at: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.QuantumJob || mongoose.model('QuantumJob', QuantumJobSchema);

