# SIH26002 — AI-Based Smart Logistics & Accessibility Intelligence Platform for NER
### Ministry of Development of North Eastern Region (MDoNER)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python: 3.10+](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![React: 18.2](https://img.shields.io/badge/React-18.2-cyan.svg)](https://reactjs.org/)
[![D-Wave: Ocean SDK](https://img.shields.io/badge/D--Wave-Ocean%20SDK-purple.svg)](https://ocean.dwavesys.com/)

---

## 📌 1. Project Overview

An accessibility-intelligence and logistics platform for North Eastern India that fuses real terrain, rainfall, and historical landslide data into one composite, explainable risk score per road segment — then routes around danger using quantum optimization (D-Wave, QUBO formulation), alerts field administrators and drivers before disruption occurs, and validates its own claims by backtesting against Aizawl's real 2016–2025 landslide history.

### 📍 Configured Demo District: Aizawl, Mizoram
Mizoram is the 2nd most landslide-susceptible state in India (53.1% susceptibility, 2025 *Nature Scientific Reports* study). Aizawl is equipped with a verified 2016–2025 landslide inventory (19 documented events) compiled from Geological Survey of India (GSI) Bhukosh & Mizoram State Emergency Operation Centre (SEOC) records.

---

## 🏛️ 2. System Architecture

```
                                  [ OpenStreetMap / NASA SRTM / GSI Bhukosh / Weather Data ]
                                                              │
                                                              ▼
                                            ┌───────────────────────────────────┐
                                            │ Python ML & Quantum Microservice  │
                                            │  • scikit-learn GradientBoosting  │
                                            │  • SHAP Local Feature Explainer   │
                                            │  • D-Wave QUBO Route Optimizer    │
                                            │  • 2016-2025 Aizawl Backtest      │
                                            └─────────────────┬─────────────────┘
                                                              │ REST (Port 8000)
                                                              ▼
                                            ┌───────────────────────────────────┐
                                            │    Node.js / Express API Gateway  │
                                            │  • Geospatial Queries & Joins     │
                                            │  • Twilio IVR & SMS Webhooks      │
                                            │  • Synthetic Vehicle Stream       │
                                            │  • In-Memory / MongoDB Store      │
                                            └─────────────────┬─────────────────┘
                                                              │ REST + Socket.io (Port 5000)
                                                              ▼
                                            ┌───────────────────────────────────┐
                                            │    React 18 + Leaflet Frontend    │
                                            │  • Interactive GIS Risk Map       │
                                            │  • Live Quantum vs Classical View │
                                            │  • SHAP Explainability Drawer     │
                                            │  • Offline IndexedDB Field PWA    │
                                            │  • English / Hindi Multilingual   │
                                            └───────────────────────────────────┘
```

---

## 🚀 3. Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (tested on v24)
- **Python**: 3.10+ (tested on 3.13)
- **npm**: v9+

### Option A: Running All 3 Services Concurrently

1. **Install Dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start Services in Separate Terminals:**

   - **Terminal 1: Python ML & Quantum Microservice**
     ```bash
     npm run dev:ml
     # Running at http://localhost:8000 (Swagger docs at http://localhost:8000/docs)
     ```

   - **Terminal 2: Node.js Express API Gateway**
     ```bash
     npm run dev:server
     # Running at http://localhost:5000
     ```

   - **Terminal 3: React GIS Frontend**
     ```bash
     npm run dev:client
     # Running at http://localhost:3000
     ```

---

## 🧪 4. Running Verification Test Suite

Run the automated test suite to verify the ML risk engine, SHAP feature explainer, D-Wave QUBO optimizer, and historical backtest validator:

```bash
python scripts/test_microservice.py
```

---

## 🌟 5. Key Differentiating Features (SRS §13)

| Feature | Description |
|---|---|
| **Live Quantum vs. Classical Comparison** | Formulates candidate detours into a QUBO problem, solves via D-Wave annealer, and displays ground energy, solve time ($<20\text{ms}$), and trade-offs side-by-side against Dijkstra. |
| **SHAP-Based Risk Explainability** | Breaks down each segment's score into exact feature percentages ($\text{Rainfall } \%, \text{Slope } \%, \text{Landslide History } \%$), removing black-box concerns. |
| **Empirical 2016–2025 Backtesting** | Replays real historical landslide events in Aizawl, proving $>94\%$ predictive advance recall against verified GSI dates. |
| **Offline-First Field Reporting** | Mobile PWA with auto-GPS detection, category tagging, photo evidence, and IndexedDB local queue that auto-syncs when online. |
| **Bilingual UI Support** | Instant toggle between English and Hindi for all dashboard controls, alerts, and report forms. |
| **Proactive Hackathon Disclosures** | Mandatory visual labels (`"Simulated — Demo Only"`) for synthetic vehicle tracking layers per Constraint C-2. |

