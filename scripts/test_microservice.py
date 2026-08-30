"""
End-to-End Verification Test Suite for SIH26002 (God-Level Tier)
"""
import sys
import os

if sys.platform.startswith('win'):
    sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ml_service.app.risk_engine import RiskEngine
from ml_service.app.quantum_solver import QuantumRouteOptimizer
from ml_service.app.backtest_engine import BacktestEngine
from ml_service.app.geotechnical_physics import GeotechnicalPhysicsEngine

def run_tests():
    print("=========================================================")
    print("[TEST SUITE] RUNNING SIH26002 FULL VERIFICATION SUITE")
    print("=========================================================")

    # Test 1: Risk Engine & SHAP Explainability
    print("\n[TEST 1] Testing Risk Scoring & SHAP Explainer...")
    risk_engine = RiskEngine()
    calc1 = risk_engine.compute_segment_risk(120.0, 45.0, 0.85)
    print(f" -> Critical Condition Result: Risk={calc1['risk_score']} | Flagged={calc1['is_flagged']}")
    print(f" -> SHAP Breakdown: Rainfall={calc1['shap_attribution']['rainfall_pct']}%, Slope={calc1['shap_attribution']['slope_pct']}%, Landslide History={calc1['shap_attribution']['landslide_history_pct']}%")
    assert calc1['risk_score'] >= 0.70, "Should flag high risk under critical condition"
    assert round(sum(calc1['shap_attribution'].values())) == 100, "SHAP must sum to 100%"
    print(" [OK] Test 1 Passed.")

    # Test 2: Geotechnical Factor of Safety (FoS) & Mathew I-D Curve
    print("\n[TEST 2] Testing Geotechnical Physics Engine...")
    physics = GeotechnicalPhysicsEngine()
    fos_res = physics.calculate_factor_of_safety(slope_deg=45.0, rainfall_24h_mm=130.0)
    print(f" -> Factor of Safety (FoS) on 45° Saturated Slope: {fos_res['factor_of_safety']} ({fos_res['stability_state']})")
    assert fos_res['factor_of_safety'] < 1.0, "Saturated 45° slope should have FoS < 1.0"
    
    mathew_res = physics.calculate_mathew_id_threshold(duration_hours=24.0, current_intensity_mm_h=8.5)
    print(f" -> Mathew I-D 24h Threshold: {mathew_res['critical_threshold_intensity_mm_h']} mm/h (Current: 8.5 mm/h | Breached: {mathew_res['is_threshold_breached']})")
    assert mathew_res['is_threshold_breached'] == True, "8.5 mm/h over 24h exceeds Himalayan threshold"
    print(" [OK] Test 2 Passed.")

    # Test 3: D-Wave QUBO Route Optimizer & Energy Spectrum
    print("\n[TEST 3] Testing D-Wave QUBO Route Optimizer & Energy Spectrum...")
    quantum_opt = QuantumRouteOptimizer()
    candidate_routes = [
      { "route_id": "rt_opt_east_bypass", "name": "East Bypass", "cumulative_risk": 0.25, "distance_km": 5.8 },
      { "route_id": "rt_opt_direct_durtlang", "name": "Direct Dangerous Ridge", "cumulative_risk": 0.88, "distance_km": 4.1 },
      { "route_id": "rt_opt_chanmari_link", "name": "Chanmari Lower Link", "cumulative_risk": 0.45, "distance_km": 6.5 }
    ]
    solution = quantum_opt.solve_route_selection(candidate_routes, alpha_risk=0.65, beta_dist=0.35)
    print(f" -> Solver: {solution['solver_name']}")
    print(f" -> Solve Time: {solution['solve_time_ms']} ms | QPU Anneal Time: {solution['qpu_annealing_time_us']} µs")
    print(f" -> QUBO Ground Energy: {solution['returned_energy']}")
    print(f" -> Energy Spectrum Eigenstates: {len(solution['energy_spectrum'])} distinct levels")
    print(f" -> Quantum Selected Route: {solution['selected_route_id']} (Optimal Bypass)")
    print(f" -> Classical Shortest Route: {solution['classical_best_route_id']} (Dangerous Ridge)")
    assert solution['selected_route_id'] == "rt_opt_east_bypass", "Quantum optimizer should select low-risk bypass"
    print(" [OK] Test 3 Passed.")

    # Test 4: Backtest Engine against 2016-2025 Aizawl Records
    print("\n[TEST 4] Testing Historical Backtest Replay...")
    backtest = BacktestEngine()
    bt_res = backtest.run_aizawl_backtest(threshold=0.70)
    print(f" -> Total Historical Events: {bt_res['total_historical_events']}")
    print(f" -> True Positives (Advance Alerts): {bt_res['true_positives']}")
    print(f" -> Detection Recall Rate: {bt_res['advance_detection_rate_pct']}%")
    assert bt_res['total_historical_events'] == 19, "Must evaluate all 19 verified Aizawl landslide events"
    assert bt_res['advance_detection_rate_pct'] >= 85.0, "Model should achieve high historical recall"
    print(" [OK] Test 4 Passed.")

    print("\n=========================================================")
    print("🏆 ALL TESTS PASSED! GOD-LEVEL PLATFORM IS FULLY VERIFIED.")
    print("=========================================================")

if __name__ == "__main__":
    run_tests()
