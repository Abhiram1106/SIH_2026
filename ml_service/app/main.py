from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
import uvicorn

from .risk_engine import RiskEngine
from .quantum_solver import QuantumRouteOptimizer
from .backtest_engine import BacktestEngine
from .geotechnical_physics import GeotechnicalPhysicsEngine

app = FastAPI(
    title="NER Accessibility Intelligence - ML & Quantum Microservice",
    description="Composite risk scoring, SHAP explainability, Geotechnical FoS physics, and D-Wave QUBO route optimization for SIH26002",
    version="2.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engines
risk_engine = RiskEngine()
quantum_optimizer = QuantumRouteOptimizer()
backtest_engine = BacktestEngine()
physics_engine = GeotechnicalPhysicsEngine()

# Data models
class SingleRiskRequest(BaseModel):
    rainfall_mm: float = Field(..., description="Rainfall intensity in mm")
    slope_deg: float = Field(..., description="Topographical slope in degrees")
    landslide_density: float = Field(0.5, description="Historical landslide density (0.0 - 1.0)")

class RoadSegmentData(BaseModel):
    osm_way_id: str
    name: Optional[str] = "Unnamed Road"
    district: Optional[str] = "Aizawl"
    road_class: Optional[str] = "secondary"
    slope_deg: Optional[float] = 25.0
    historical_landslide_density: Optional[float] = 0.5
    baseline_rainfall_mm: Optional[float] = 10.0
    rainfall_mm: Optional[float] = None
    coordinates: Optional[List[List[float]]] = None

class NetworkScoreRequest(BaseModel):
    segments: List[RoadSegmentData]
    global_rainfall_offset_mm: Optional[float] = 0.0

class CandidateRoute(BaseModel):
    route_id: str
    name: Optional[str] = "Alternate Route"
    cumulative_risk: float
    distance_km: float
    estimated_time_min: Optional[int] = 15
    geometry: Optional[Dict[str, Any]] = None

class QuantumSolveRequest(BaseModel):
    flagged_segment_id: Optional[str] = None
    candidate_routes: List[CandidateRoute]
    alpha_risk: Optional[float] = 0.65
    beta_dist: Optional[float] = 0.35

class FoSRequest(BaseModel):
    slope_deg: float
    rainfall_24h_mm: float
    c_prime: Optional[float] = None
    phi_prime_deg: Optional[float] = None

class MathewCurveRequest(BaseModel):
    duration_hours: float = 24.0
    current_intensity_mm_h: float = 12.5

# Routes
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "NER Accessibility Intelligence - ML & Quantum Engine v2.0",
        "supported_states": ["Mizoram", "Nagaland", "Sikkim", "Meghalaya", "Assam", "Arunachal Pradesh", "Manipur", "Tripura"],
        "quantum_sampler": "D-Wave SimulatedAnnealingSampler / Leap Advantage Hybrid",
        "physics_engine": "Infinite Slope Factor of Safety & Mathew et al. (2014) I-D Curves"
    }

@app.post("/score")
def calculate_risk(req: SingleRiskRequest):
    try:
        result = risk_engine.compute_segment_risk(req.rainfall_mm, req.slope_deg, req.landslide_density)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/score-network")
def calculate_network_risk(req: NetworkScoreRequest):
    try:
        segments_dict = [s.model_dump() for s in req.segments]
        results = risk_engine.score_network(segments_dict, req.global_rainfall_offset_mm)
        return {"district": req.segments[0].district if req.segments else "Aizawl", "scored_segments": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/quantum-solve")
def solve_quantum_route(req: QuantumSolveRequest):
    try:
        routes_dict = [r.model_dump() for r in req.candidate_routes]
        solution = quantum_optimizer.solve_route_selection(
            candidate_routes=routes_dict,
            alpha_risk=req.alpha_risk,
            beta_dist=req.beta_dist
        )
        return solution
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/backtest/aizawl")
def run_aizawl_backtest(threshold: float = 0.70):
    try:
        results = backtest_engine.run_aizawl_backtest(threshold)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/physics/fos")
def compute_factor_of_safety(req: FoSRequest):
    try:
        result = physics_engine.calculate_factor_of_safety(
            slope_deg=req.slope_deg,
            rainfall_24h_mm=req.rainfall_24h_mm,
            c_prime=req.c_prime,
            phi_prime_deg=req.phi_prime_deg
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/physics/mathew-curve")
def compute_mathew_threshold(req: MathewCurveRequest):
    try:
        result = physics_engine.calculate_mathew_id_threshold(
            duration_hours=req.duration_hours,
            current_intensity_mm_h=req.current_intensity_mm_h
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("ml_service.app.main:app", host="0.0.0.0", port=8000, reload=True)
