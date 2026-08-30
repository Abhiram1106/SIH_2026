# Software Requirements Specification
## NER Accessibility Intelligence Platform (SIH26002)

**Document version:** 1.0
**Conforms to structure of:** IEEE 830 SRS convention (adapted)
**PS ID:** SIH26002 | **Theme:** Transportation & Logistics | **Category:** Software
**Organization:** Ministry of Development of North Eastern Region (MDoNER)

---

## 1. Introduction

### 1.1 Purpose
This document specifies functional and non-functional requirements for the NER Accessibility Intelligence Platform, a system for real-time road/bridge accessibility monitoring, disruption prediction, quantum-assisted route optimization, and field-level incident reporting across North Eastern India. Intended audience: development team, hackathon judges, MDoNER stakeholders.

### 1.2 Scope
The system ingests public geospatial and meteorological data, computes a per-road-segment risk score, generates and selects alternate routes when segments are flagged, issues alerts, and accepts field reports that feed back into the model. Out of scope for this build: live integration with actual government transport-fleet GPS systems, production-scale multi-district offline sync (see §3.5, Constraints).

### 1.3 Definitions, Acronyms, Abbreviations
| Term | Definition |
|---|---|
| Risk segment | A discrete stretch of road network (OSM way) assigned one composite risk score |
| QUBO | Quadratic Unconstrained Binary Optimization — the mathematical formulation submitted to the quantum annealer |
| Flagged corridor | A risk segment whose score exceeds the configured threshold |
| Field official | A district/local authority user submitting ground-truth reports (PS-named user class) |
| IVR | Interactive Voice Response — missed-call-based reporting channel (system extension, not PS-mandated) |

### 1.4 References
Official PS: sih.gov.in/sih2026PS (SIH26002). Full source/licensing/legal reference list: see companion document `SIH26002_SRS_PRD.md` §9–11, unchanged and incorporated by reference.

---

## 2. Overall Description

### 2.1 Product Perspective
Standalone web application (React SPA) with a Node/Express API layer, a MongoDB datastore, and an internal Python microservice handling ML inference and quantum job submission. Not a modification of an existing system; no external system integration exists at build time beyond the public data APIs listed in §5.

### 2.2 User Classes and Characteristics
| Class | Named in PS? | Technical proficiency | Primary use |
|---|---|---|---|
| Field official / local authority | Yes (PS ask f) | Low–medium | Submit geo-tagged reports via mobile app |
| District administrator | Yes (implied, ask a/g) | Medium | View dashboard, monitor flagged corridors |
| IVR caller (citizen/officer, low-connectivity) | No — system extension | None required | Report hazard via missed call |
| System administrator | Implied | High | Configure risk thresholds, manage users |

### 2.3 Operating Environment
Web frontend: any evergreen browser, mobile-responsive. Backend: Node.js 18+ runtime, Linux server or containerized deployment. Python microservice: Python 3.10+, invoked via internal REST call from the Express backend. Demo scope: single-district deployment (Aizawl, Mizoram).

### 2.4 Constraints
- C-1: Quantum route selection (D-Wave QUBO) is scoped to single flagged-corridor candidate sets (≤30 destinations per the `dwave-examples/mvrp`-derived solver); full-network optimization is out of scope and remains classical (OSRM)
- C-2: Vehicle GPS tracking uses synthetic data; no live integration with real fleet systems exists
- C-3: Demo district limited to Aizawl (primary) / Kohima (backup) due to verified GSI data coverage
- C-4: Twilio alerting operates on free-trial constraints (pre-verified recipient numbers only) at demo time

### 2.5 Assumptions and Dependencies
Assumes continuous availability of third-party APIs (OpenWeatherMap, D-Wave Leap, Twilio) at their published free-tier terms (see companion document §10). Assumes GSI Bhukosh data remains downloadable in its current public form.

---

## 3. Specific Requirements

### 3.1 Functional Requirements

#### FR-1: Road Network Ingestion
**Traces to PS ask (a).**
- FR-1.1: System shall import OpenStreetMap road-network data for the configured district as a set of way segments, each with a unique segment ID, geometry (LineString), and metadata (road class, name)
- FR-1.2: Each segment shall be stored with a default risk score of 0 (unassessed) until first scoring pass completes

#### FR-2: Hazard Data Ingestion
**Traces to PS ask (b).**
- FR-2.1: System shall poll OpenWeatherMap API for current and forecast rainfall intensity per district, at a configurable interval (default: hourly)
- FR-2.2: System shall load NASA SRTM elevation data and derive slope (degrees) per road segment via a preprocessing step (one-time per district, not real-time)
- FR-2.3: System shall load GSI Bhukosh landslide susceptibility classification (high/moderate/low) and historical landslide point density per segment's buffer zone (default buffer: 500m)

#### FR-3: Composite Risk Scoring
**Traces to PS ask (b).**
- FR-3.1: System shall compute a composite risk score (0.0–1.0) per segment using a weighted function of: rainfall intensity (normalized), slope (normalized), historical landslide density (normalized)
- FR-3.2: Weights shall be configurable; default weights derived from the scikit-learn model trained on Aizawl's 2016–2025 backtest inventory (see FR-9)
- FR-3.3: System shall generate a SHAP attribution value per input feature for every scored segment, stored alongside the score
- FR-3.4: Recomputation shall trigger on new rainfall data ingestion (FR-2.1) for the affected district

#### FR-4: Risk Threshold & Flagging
- FR-4.1: System shall flag a segment as "high-risk" when its composite score exceeds a configurable threshold (default: 0.7)
- FR-4.2: State transition (unflagged → flagged, flagged → unflagged) shall be logged with timestamp

#### FR-5: Candidate Route Generation
**Traces to PS ask (c).**
- FR-5.1: On segment flagging, system shall query OSRM for up to N candidate alternate routes (default N=5) bypassing the flagged segment, between the same origin/destination pair
- FR-5.2: Each candidate route shall be scored by cumulative risk (sum of composite scores across its constituent segments) and distance

#### FR-6: Quantum Route Selection
**Traces to PS ask (c). System differentiator — see companion doc §13.**
- FR-6.1: System shall formulate the candidate-route selection problem as a QUBO, with binary variables representing route selection and a cost function combining risk-weighted distance
- FR-6.2: The QUBO shall be submitted to D-Wave's Leap cloud service via the Ocean SDK; the returned lowest-energy solution shall be selected as the optimal route
- FR-6.3: System shall log the raw QUBO problem, the D-Wave job ID, solve time, and returned energy value for auditability
- FR-6.4: System shall also compute the classical (Dijkstra/OSRM-ranked) best route for the same candidate set and display both, per the "quantum vs classical" differentiator (companion doc §13)
- FR-6.5: If the D-Wave API is unreachable or exceeds a configured timeout (default: 10s), system shall fall back to the classical result and flag the response as "fallback — quantum unavailable"

#### FR-7: Vehicle Tracking (Simulated)
**Traces to PS ask (d). Constraint C-2 applies.**
- FR-7.1: System shall generate synthetic GPS traces for demo vehicles along real route geometries at a configurable speed
- FR-7.2: All UI elements displaying simulated vehicle position shall carry a persistent visual label: "Simulated — demo only"
- FR-7.3: No simulated data shall be represented as, or exportable as, real fleet data

#### FR-8: Alerting
**Traces to PS ask (e).**
- FR-8.1: On segment flagging (FR-4.1), system shall trigger an SMS via Twilio to all subscribed recipients for the affected district
- FR-8.2: System shall trigger an in-app/push notification to authenticated dashboard users for the same event
- FR-8.3: Alert payload shall include: segment ID, risk score, human-readable location description, timestamp, and (if available) the selected alternate route

#### FR-9: Field Reporting
**Traces to PS ask (f).**
- FR-9.1: Authenticated field officials shall be able to submit a report via the web/mobile app containing: geolocation (lat/long), photo upload, free-text description, category (blocked road / damaged bridge / landslide observed / other), timestamp
- FR-9.2: System shall accept reports via a missed-call IVR channel (system extension — not PS-mandated): caller ID is logged, an automated callback records a short voice note or triggers an SMS-based category selection
- FR-9.3: All submitted reports shall be persisted and linked to the nearest road segment (spatial join, ≤200m tolerance)
- FR-9.4: New reports affecting a segment's historical-density input shall be incorporated into the next scheduled model retraining pass (not real-time)

#### FR-10: Dashboard
**Traces to PS ask (g).**
- FR-10.1: System shall render a district-wise map view showing all segments color-coded by current risk score
- FR-10.2: System shall render a list/table view of currently flagged corridors, sortable by risk score and recency
- FR-10.3: System shall display incoming field reports as map markers with click-through detail
- FR-10.4: Dashboard shall support filtering by district, risk level, and time range

#### FR-11: Multilingual & Offline Support
**Traces to PS ask (h).**
- FR-11.1: Alert and dashboard UI text shall support at minimum English and Hindi, with a language-selection mechanism (extensible to regional languages as a documented future item — not built in the demo)
- FR-11.2: The field-reporting mobile interface shall function offline: reports queue locally (IndexedDB) and sync automatically when connectivity resumes
- FR-11.3: A Service Worker shall cache the dashboard's last-fetched risk-map state for offline viewing

#### FR-12: Historical Backtest Validation
**System-added rigor — not a PS requirement, differentiator per companion doc §13.**
- FR-12.1: System shall provide a "replay mode" that runs the risk-scoring model against Aizawl's documented 2016–2025 landslide inventory dates, and displays whether the model would have flagged each real event in advance of its recorded date
- FR-12.2: Backtest results (true positive / false negative counts) shall be displayed as a summary metric on a dedicated validation screen, not fabricated as a live accuracy claim

---

### 3.2 Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | Risk score recomputation for a single district (≈500 segments) shall complete within 30 seconds of new rainfall data arrival |
| NFR-2 | Performance | QUBO solve + API round-trip (D-Wave Leap) shall complete within 10 seconds under normal network conditions (backed by documented sub-second QPU solve times; total includes network overhead) |
| NFR-3 | Reliability | System shall degrade gracefully to classical routing if the quantum service is unavailable (see FR-6.5) — no user-facing failure state |
| NFR-4 | Usability | Field-reporting flow shall be completable in ≤3 taps from app open for the photo-report path |
| NFR-5 | Accessibility | IVR reporting path shall require no literacy and no smartphone |
| NFR-6 | Data integrity | All simulated/synthetic data shall be visually and programmatically distinguishable from real data (see FR-7.2) |
| NFR-7 | Security | Field official accounts shall be authenticated (token-based); report submission endpoints shall require a valid session token |
| NFR-8 | Transparency | Every risk score displayed to a user shall have its SHAP attribution available on demand (FR-3.3) — no opaque scores in the UI |
| NFR-9 | Compliance | Geospatial data handling shall use only publicly released datasets (see companion doc §11) — no independent high-precision survey conducted by the system |
| NFR-10 | Cost | System shall operate within free-tier limits of all third-party services for demo purposes (OpenWeatherMap ≤1,000 calls/day, D-Wave Leap free trial allotment, Twilio trial credit, Google Maps India free threshold) — see companion doc §10 for exact figures. Note: Google Maps Platform is the sole component requiring a billing account/card on file even for free-tier use — all other services require no card |

---

## 4. Data Model (MongoDB collections)

### 4.1 `road_segments`
```
{
  _id: ObjectId,
  osm_way_id: String,
  district: String,                    // e.g. "Aizawl"
  geometry: { type: "LineString", coordinates: [[lng, lat], ...] },  // GeoJSON
  road_class: String,
  current_risk_score: Number,           // 0.0–1.0
  risk_factors: {
    rainfall_norm: Number,
    slope_norm: Number,
    landslide_density_norm: Number
  },
  shap_attribution: {
    rainfall_pct: Number,
    slope_pct: Number,
    landslide_history_pct: Number
  },
  is_flagged: Boolean,
  last_scored_at: ISODate,
  flag_history: [ { flagged_at: ISODate, unflagged_at: ISODate } ]
}
// Index: 2dsphere on geometry, compound index on (district, is_flagged)
```

### 4.2 `field_reports`
```
{
  _id: ObjectId,
  reporter_type: String,               // "field_official" | "ivr"
  reporter_id: String,                 // user ID or caller ID
  location: { type: "Point", coordinates: [lng, lat] },
  nearest_segment_id: ObjectId,        // FK to road_segments, spatial-join result
  category: String,                    // "blocked_road" | "damaged_bridge" | "landslide" | "other"
  description: String,
  photo_url: String,                   // nullable
  submitted_at: ISODate,
  synced_offline: Boolean              // true if queued via IndexedDB before sync
}
// Index: 2dsphere on location
```

### 4.3 `quantum_jobs`
```
{
  _id: ObjectId,
  segment_id: ObjectId,                // flagged segment that triggered this job
  candidate_routes: [ { route_id: String, geometry: Object, cumulative_risk: Number, distance_km: Number } ],
  qubo_problem: Object,                // serialized QUBO matrix
  dwave_job_id: String,
  solve_time_ms: Number,
  returned_energy: Number,
  selected_route_id: String,
  classical_best_route_id: String,     // for the quantum-vs-classical comparison (FR-6.4)
  fallback_used: Boolean,              // true if FR-6.5 triggered
  submitted_at: ISODate
}
```

### 4.4 `alerts`
```
{
  _id: ObjectId,
  segment_id: ObjectId,
  channel: String,                     // "sms" | "app_notification"
  recipients: [String],
  payload: { risk_score: Number, location_description: String, alt_route_id: String },
  sent_at: ISODate,
  twilio_message_sid: String           // nullable, present for sms channel
}
```

---

## 5. External Interface Requirements

### 5.1 REST API Endpoints (Express backend)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/segments?district={d}` | Fetch all road segments + current risk state for a district | None (public dashboard) |
| GET | `/api/segments/:id/shap` | Fetch SHAP attribution detail for one segment | None |
| GET | `/api/segments/:id/routes` | Fetch candidate + selected route (quantum vs classical) for a flagged segment | None |
| POST | `/api/reports` | Submit a field report (photo/geolocation/category) | Bearer token (field official) |
| POST | `/api/reports/ivr-callback` | Twilio IVR webhook — logs missed-call report | Twilio signature validation |
| GET | `/api/alerts?district={d}&since={ts}` | Fetch recent alert history | Bearer token |
| POST | `/api/admin/threshold` | Update risk-flagging threshold | Bearer token (admin role) |
| GET | `/api/backtest/aizawl` | Run/fetch historical backtest results (FR-12) | None |
| POST | `/internal/score` | (Internal) Express → Python microservice: trigger risk scoring for a district | Internal service token |
| POST | `/internal/quantum-solve` | (Internal) Express → Python microservice: submit QUBO, return selected route | Internal service token |

### 5.2 Third-Party API Interfaces
| Service | Interface used | Notes |
|---|---|---|
| OpenWeatherMap | REST, `GET /data/2.5/weather`, `GET /data/2.5/forecast` | Free tier limits per companion doc §9 |
| D-Wave Leap | Ocean SDK (`dwave-system`, `dimod`), Python client library | Internal microservice only, not exposed to frontend |
| Twilio | REST API (Programmable SMS, Programmable Voice for IVR) | Webhook-based for inbound IVR (FR-9.2) |
| OSRM | Self-hosted REST API, `GET /route/v1/{profile}/{coordinates}` | Deployed as internal service, not third-party network call |
| Google Maps Platform | JS Maps API (secondary/optional basemap layer only) | Requires Google Cloud billing account + API key; not used for any core routing/risk logic, purely an alternate visual basemap to Leaflet/OSM |

### 5.3 User Interface Requirements
- UI-1: Dashboard shall be responsive down to a 375px viewport width (mobile field-official use)
- UI-2: Risk color coding shall use a consistent scale (green/amber/red) matching WCAG AA contrast minimums
- UI-3: All simulated data (FR-7.2) shall carry a visually distinct badge/label, not merely a tooltip

---

## 6. Use Cases

### UC-1: District administrator views flagged corridors
- **Actor:** District administrator
- **Precondition:** Risk scoring has run at least once for the district (FR-3.4)
- **Main flow:** Admin opens dashboard → system renders map + flagged-corridor list (FR-10.1, FR-10.2) → admin selects a flagged segment → system displays SHAP breakdown (FR-3.3) and selected alternate route with quantum-vs-classical comparison (FR-6.4)
- **Postcondition:** Admin has full context on why a segment was flagged and what route is recommended

### UC-2: Field official submits a hazard report
- **Actor:** Field official
- **Precondition:** Official is authenticated; device has camera/GPS access (or is offline, see alternate flow)
- **Main flow:** Official opens app → captures photo, confirms auto-detected geolocation, selects category → submits (FR-9.1) → system spatial-joins to nearest segment (FR-9.3)
- **Alternate flow (offline):** Submission queues in IndexedDB (FR-11.2) → syncs automatically on reconnect
- **Postcondition:** Report is persisted, linked to a segment, and queued for next model retraining pass (FR-9.4)

### UC-3: Citizen/officer reports via missed call (system extension)
- **Actor:** IVR caller
- **Precondition:** None — no account or smartphone required
- **Main flow:** Caller dials the published number, hangs up (missed call) → Twilio webhook triggers callback → automated flow captures category via keypad/voice → system logs report (FR-9.2)
- **Postcondition:** Report logged with caller ID and best-available location (cell-tower or manually confirmed)

### UC-4: System auto-flags a segment and routes around it
- **Actor:** System (automated)
- **Precondition:** Rainfall data ingestion has updated a district's data (FR-2.1)
- **Main flow:** Risk scores recompute (FR-3.1) → segment crosses threshold (FR-4.1) → candidate routes generated (FR-5.1) → QUBO submitted to D-Wave (FR-6.1–6.2) → alert dispatched (FR-8.1–8.2)
- **Exception flow:** D-Wave unreachable → classical fallback used, response flagged accordingly (FR-6.5)
- **Postcondition:** Dashboard reflects new flag state; alert recipients notified; quantum job logged for audit (FR-6.3)

---

## 7. Traceability Matrix

| PS Ask | Requirement IDs |
|---|---|
| (a) Monitor real-time accessibility | FR-1, FR-10.1 |
| (b) Predict disruptions | FR-2, FR-3, FR-4 |
| (c) AI-based alternate routes + delays | FR-5, FR-6 |
| (d) GPS vehicle tracking | FR-7 (simulated, per Constraint C-2) |
| (e) Automated alerts | FR-8 |
| (f) Field official geo-tagged reports | FR-9.1, FR-9.3, FR-9.4 |
| (g) Centralized dashboards | FR-10 |
| (h) Multilingual + offline sync | FR-11 |
| — (system extension, not PS-mandated) | FR-9.2 (IVR), FR-12 (backtest) |

---

## 8. Appendix — Open Verification Items
Carried forward from companion document §17, unchanged: `dwave-examples/mvrp` not yet forked/run end-to-end by the team; GSI Aizawl data completeness not yet checked first-hand; MongoDB hosting region unconfirmed; QUBO formulation not yet reviewed by anyone with quantum background.

This SRS is the technical specification layer; `SIH26002_SRS_PRD.md` remains the narrative/product-context companion document (background story, demo script, licensing/legal verification, differentiator rationale) — read together, not as duplicates.
