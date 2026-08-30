# SIH26002 — Software Requirements & Product Document
## AI-Based Smart Logistics and Accessibility Intelligence Platform for North Eastern Region (NER)

| Field | Value |
|---|---|
| Document type | SRS / PRD (consolidated master reference) |
| Problem Statement ID | SIH26002 |
| Theme | Transportation & Logistics |
| Category | Software |
| Organization | Ministry of Development of North Eastern Region (MDoNER) |
| Status | Locked — verified against official portal text, real data sources, and real licensing/legal checks |
| Last updated | Consolidated master version |

---

## 1. Executive Summary

An accessibility-intelligence platform for North Eastern India that fuses real terrain, rainfall, and historical landslide data into one composite, explainable risk score per road segment — then routes around danger using real quantum hardware (D-Wave, QUBO formulation), alerts field administrators and drivers before disruption occurs, and validates its own claims by backtesting against a real, documented landslide history rather than asserting accuracy.

Built on the MERN stack with a Python microservice for ML/quantum, using only publicly available, license-verified data sources and tools, scoped honestly to what a student team can build and defend in a hackathon window.

---

## 2. Official Problem Statement (verbatim reference)

**Background:** The North Eastern Region (NER) faces major logistics and accessibility challenges due to difficult terrain, extreme weather conditions, limited transport connectivity, and frequent road disruptions caused by landslides, floods, and infrastructure gaps. Transportation of essential goods such as medicines, food supplies, construction materials, and agricultural produce to remote districts often gets delayed, leading to supply shortages, increased costs, and disruption in public service delivery. Currently, there is no integrated intelligent platform that can provide real-time logistics visibility, route accessibility status, predictive disruption alerts, and optimized transportation planning for the region.

**Official functional asks (a–h), verbatim from the PS:**
- (a) Monitor real-time road, bridge, and transport accessibility across districts and remote locations
- (b) Predict possible route disruptions caused by landslides, floods, heavy rainfall, road damage, or traffic congestion
- (c) Provide AI-based alternate route suggestions and estimated travel delays
- (d) Track movement of vehicles carrying essential commodities, medicines, agricultural produce, and construction materials through GPS integration
- (e) Generate automated alerts for blocked roads, inaccessible regions, delayed deliveries, and high-risk transport corridors
- (f) Enable field officials and local authorities to upload geo-tagged updates, photographs, and incident reports from remote locations
- (g) Create centralized dashboards for district-wise connectivity status, logistics bottlenecks, emergency accessibility routes, real-time movement status
- (h) Support multilingual notifications and offline data synchronization for low-network areas

---

## 3. Background Story (motivation, in plain terms)

The North Eastern Region moves on roads that don't forgive mistakes. A single monsoon downpour can turn a highway into a mudslide, a bridge into a memory, a district into an island. When that happens, it's a truck full of medicine stuck short of a clinic, a family waiting on supplies that were due yesterday, a district administration finding out about a landslide only after someone drives into it.

Today, nobody sees this coming. There's no live picture of which roads are open, which corridors are about to fail. Response is reactive by default. This platform replaces blind reaction with informed anticipation, using data that already exists in public satellites, weather stations, and geological surveys — just never stitched together for the people who need it.

---

## 4. What / Why / How

| | Content |
|---|---|
| **What's broken** | No integrated platform shows real-time road/bridge accessibility across NER districts. Disruptions are discovered after the fact. Essential-goods movement has no visibility or alternate-route guidance. Field officials have no fast channel to report hazards. |
| **Why it matters, why now** | NER terrain + monsoon intensity make disruption frequent, not rare. Existing monitoring is manual and reactive. Climate volatility is increasing disruption frequency year over year. |
| **How we solve it** | Fuse 3 independent public data sources into one composite, explainable risk score per road segment. Flag high-risk corridors before disruption. Use quantum annealing to select the best alternate route among flagged-corridor candidates. Close the loop with field-official reporting feeding straight back into the model. |

---

## 5. Target Users / Stakeholders — precision note

**Explicitly named in the official PS text:** field officials, local authorities, district administrations, disaster management authorities. These are the PS's actual primary users.

**Not explicit in SIH26002's own text (flagging honestly):** general-citizen hazard reporting is *not* stated in this PS — it's stated more directly in the related SIH26001 (landslide PS) and was carried across during early drafting. We've kept a citizen/low-literacy reporting channel (missed-call IVR) as **our own added-value extension**, not a PS requirement — present it that way if asked, since overclaiming PS alignment on this point would not hold up under scrutiny.

**Downstream beneficiaries (implied, not named users):** operators moving essential goods — medicines, food, construction material, agricultural produce (the PS's own opening example).

---

## 6. Scope — MVP Tiers

### 6.1 Core (real data, real logic — build this for real)
| Feature | Maps to PS ask |
|---|---|
| Composite risk-scoring engine per road segment | (b) |
| GIS dashboard — district-wise connectivity, flagged corridors | (a), (g) |
| Candidate alternate-route generation (OSRM) + quantum route selection (D-Wave QUBO) | (c) |
| Real-time SMS/app alerts on flagged corridors | (e) |
| Field-official geo-tagged reporting (app photo) | (f) |
| Offline-capable demo path (Service Worker + IndexedDB) | (h) |

### 6.2 Simulated layer (build it, disclose it explicitly)
| Feature | Disclosure required |
|---|---|
| Vehicle GPS tracking (synthetic traces along real routes) | State explicitly: "simulated for demo, production path would integrate with state transport fleet systems" — per PS ask (d), no public GPS feed of real NER supply vehicles exists |

### 6.3 Cut / future roadmap (say this out loud, don't hide it)
- Full government transport-monitoring-system integration
- Nationwide, all-district production-scale offline sync
- Real live GPS tracking of actual government/commercial supply vehicles
- Full-network quantum routing (production stays on classical OSRM at scale; quantum applies per flagged corridor only)

### 6.4 Our added-value layer (beyond PS minimum — disclose as our addition, not a PS requirement)
- Missed-call IVR reporting channel for low-literacy, no-smartphone users
- SHAP-based explainability on the risk score
- Historical backtest validation against real GSI landslide records
- Quantum-vs-classical route comparison shown live in the demo

---

## 7. System Architecture

```
Row 1:  Data Sources (OSM, IMD, SRTM, GSI) → Risk-Scoring Engine → Quantum Route Selector (D-Wave QUBO) → GIS Dashboard + Alerts
Row 2:  Field Reports (officials) → MongoDB (geospatial) → Simulated Vehicle Layer (disclosed) → SMS/App Notification

Vertical links: MongoDB → Risk-Scoring Engine (feeds model updates)
                SMS/App Notification → GIS Dashboard (alert state reflected on dashboard)
```

**Data flow, step by step:**
1. Ingest rainfall (IMD/OpenWeatherMap), slope (SRTM), landslide susceptibility (GSI) for the demo district
2. Compute composite risk score per road segment (Python/scikit-learn), with SHAP attribution
3. Decision: if flagged high-risk → generate candidate detours (OSRM) → solve route selection via D-Wave QUBO (Leap). If not flagged → continue normal routing
4. Update dashboard, trigger SMS/app alert (Twilio)
5. Field officials submit geo-tagged reports (app) or missed-call IVR (our extension) → feeds back into step 1, tightening the model over time

---

## 8. Tech Stack (MERN + Python ML/Quantum microservice)

| Layer | Tool | Why |
|---|---|---|
| Frontend | React + Leaflet.js (primary) + Google Maps Platform (secondary basemap) | Leaflet/OSM for core rendering, no cost, no billing account; Google Maps offered as an optional secondary basemap layer |
| Backend / API | Node.js + Express.js | Main API layer — routing requests, auth, dashboard data, field reports |
| Database | MongoDB (GeoJSON + 2dsphere indexing) | Native geospatial queries; flexible schema fits variable field-report data (photos, IVR logs, metadata) |
| ML Microservice | Python + scikit-learn | Risk-scoring model, called internally from the Express backend |
| Quantum Optimization | D-Wave Ocean SDK / Leap (QUBO) | Real quantum hardware, same Python microservice |
| Routing (baseline, full-network) | OSRM | Classical fallback for anything outside flagged-corridor scope |
| Weather Data | OpenWeatherMap API | Free tier: 60 calls/min, ~1,000/day |
| Elevation / Slope | NASA SRTM | Public domain |
| Alerts | Twilio (SMS + IVR) | Pay-as-you-go, free trial credit sufficient for demo |
| Offline Demo Path | Service Worker + IndexedDB | Native browser APIs |

**Why not pure MERN:** Node/Express has no equivalent to scikit-learn or the D-Wave Ocean SDK — both are Python-only ecosystems. Faking the ML/quantum layer in JavaScript would mean either fabricating non-existent libraries or quietly downgrading the verified quantum feature. The Python microservice is the one deliberate, disclosed exception to the MERN stack, called internally via API — a standard, defensible hybrid pattern.

---

## 9. APIs & Data Sources — full reference

| Source | Purpose | Access | Verified status |
|---|---|---|---|
| OpenStreetMap | NER road network (primary basemap) | Public, free | Crowdsourced, globally public, no restriction |
| Google Maps Platform | Secondary/optional basemap | Free tier: ~70,000 requests/month for India-billed accounts (post-March 2025 restructure) | **Requires a Google Cloud billing account and card on file** to activate, unlike every other tool in this stack — free tier usage stays uncharged, but the card requirement itself is a real point of difference, disclose if asked |
| Geological Survey of India — Bhukosh/Bhusanket | Landslide susceptibility, historical inventory | Public, free download | Confirmed covers NER Tertiary Belt; already GSI-published, not a new survey |
| IMD / OpenWeatherMap API | Rainfall data | Free tier: 60 calls/min, ~1,000/day | No credit card required |
| NASA SRTM | Elevation/slope | Public domain | US government open data |
| OSRM | Baseline routing | Free, self-hosted | BSD-2-Clause |
| D-Wave Ocean SDK / Leap | Quantum route optimization | Free trial: 1 min QPU (400–4,000 runs) + 20 min hybrid solver | Apache 2.0 SDK; no queue wait; official `dwave-examples/mvrp` template available to fork |
| Twilio | SMS + IVR alerts | Pay-as-you-go; ~$15 one-time trial credit (~1,800 SMS), no card required | **Not free long-term** — trial restricts sending to pre-verified numbers only, "Sent from Twilio trial" prefix |

---

## 10. Licensing Verification (cross-checked, not assumed)

| Tool | License | Status |
|---|---|---|
| React, Node.js, Express.js, Leaflet.js, OSRM | MIT / BSD-2-Clause | Fully free, open source, forever |
| D-Wave Ocean SDK | Apache 2.0 | Fully free, open source |
| Python, scikit-learn | PSF / BSD | Fully free |
| MongoDB Community Server | SSPL | Free to self-host for this use case — the SSPL restriction only applies if reselling MongoDB itself as a hosted DBaaS to third parties; does not affect a normal application |
| OpenWeatherMap | Proprietary, free tier | Free within 60 calls/min / ~1,000/day; no card required |
| D-Wave Leap | Proprietary, free trial | Free trial tier, not unlimited-forever; sufficient for hackathon-scale QUBO solves |
| Twilio | Proprietary, pay-as-you-go | **Not free** — one-time trial credit only, flag this precisely if asked, don't claim "free" |
| Google Maps Platform | Proprietary, freemium | **Requires billing account/card even for free-tier use** — the only tool in the stack with this requirement; free tier itself (India threshold) covers hackathon-scale usage |

---

## 11. Legal / Regulatory Verification

**Hardware:** None involved. Fully cloud/software stack — no physical device owned, imported, or operated.

**Quantum export controls:** US 2024 export controls target physical quantum computers, cryogenic equipment, and engineering IP for *building* quantum hardware — not ordinary commercial cloud-API usage. Restrictions specifically name sanctioned countries (China, Russia, Iran); India is not in that category. Using D-Wave's Leap API as a customer is a standard SaaS subscription, not an export-controlled transaction. **No risk for this use case.**

**Geospatial data (India-specific, relevant given NER is a border region):** India's 2021 Geospatial Data Guidelines liberalized the older regime that used to flatly restrict mapping in border areas. Key distinction: the restricted activity is *conducting new high-precision surveys/street-view mapping*, reserved for Indian entities. This platform uses **already-public data** (OpenStreetMap, NASA SRTM at ~30m resolution, GSI's own already-published maps) — not new survey collection. This falls outside the restricted-activity category.

**One disclosed forward-looking item, not a current blocker:** the guidelines require above-threshold-accuracy geospatial data to be "stored and processed only in India." For a hackathon demo this doesn't apply; for a production deployment, MongoDB hosting region should be confirmed as India-based (e.g., MongoDB Atlas Mumbai region) to stay compliant.

---

## 12. Verified Demo District

**Primary: Aizawl, Mizoram.** Mizoram is the 2nd most landslide-susceptible state in India (53.1% susceptibility, 2025 Nature Scientific Reports national study). Aizawl has a real, cross-verified 2016–2025 landslide inventory (19 documented events) built from GSI's own Bhukosh/Bhusanket database plus Mizoram State Emergency Operation Centre records.

**Backup: Kohima, Nagaland.** Nagaland is the single most landslide-susceptible state in India (55%). Kohima is one of 21 districts with an active, official GSI landslide forecast bulletin as of the 2025 monsoon.

---

## 13. Differentiating Features (our additions, clearly separated from PS minimums)

| Feature | What it proves |
|---|---|
| Quantum vs. classical shown side by side | The quantum feature is demonstrated, not just claimed — visible proof on stage |
| Historical backtest against Aizawl's real 2016–2025 records | Model claims are checkable against real dated events, not asserted |
| Missed-call IVR reporting | Reaches low-literacy, no-smartphone users — genuine accessibility, not a PS requirement, disclosed as our extension |
| SHAP-based risk explainability | Answers "is this a black box" before a judge asks |

---

## 14. Risks & Mitigations (consolidated)

| Risk | Mitigation |
|---|---|
| No live GPS fleet data exists | Clearly-labeled synthetic vehicle layer, disclosed proactively in the demo |
| GSI landslide data sparse in some districts | Scope live demo to Aizawl, which has verified, cross-checked data |
| No government transport-system integration access | API stub shown as the production-roadmap integration point |
| Quantum annealer scales only to small candidate sets | Scope quantum route selection to one flagged corridor at a time — state this before asked |
| "Is this really quantum, or marketing?" | Show the live D-Wave API call and returned solution on stage |
| D-Wave free-tier queue unpredictability | Pre-recorded fallback clip of one successful run |
| Twilio isn't actually free | State "free trial credit covers our demo" precisely if asked about cost/scale — don't claim "free" outright |
| Citizen-reporting scope overclaim | State IVR/citizen channel as our own extension, not a PS requirement, if pressed on PS alignment |

---

## 15. Demo Script

1. Open dashboard — live NER map, current risk-scored segments (real data)
2. Overlay a rainfall event — watch a segment's score recalculate live
3. Trigger the flag — show the quantum annealer call live: candidate detours submitted to D-Wave Leap, best route returned and highlighted
4. Fire the alert — SMS/notification goes out in real time
5. Submit a field report live — geo-tagged, appears on dashboard instantly
6. Explicitly state "this vehicle layer is simulated for demo purposes" before showing the reroute — proactive disclosure
7. Close with the production-integration slide: what's real today, what's a stub, what a real MDoNER deployment adds

---

## 16. References

```
OpenStreetMap — openstreetmap.org
Google Maps Platform (secondary basemap) — mapsplatform.google.com
Geological Survey of India — gsi.gov.in / bhukosh.gsi.gov.in
GSI Bhusanket — bhusanket.gsi.gov.in
IMD / OpenWeatherMap — mausam.imd.gov.in / openweathermap.org
NASA SRTM — earthdata.nasa.gov
OSRM — project-osrm.org
D-Wave Ocean SDK / Leap — ocean.dwavesys.com / cloud.dwavesys.com
dwave-examples/mvrp — github.com/dwave-examples/mvrp
National landslide susceptibility study (2025) — nature.com/articles/s41598-025-33446-0
Aizawl landslide inventory 2016–2025 — arxiv.org/pdf/2606.23281
India Geospatial Data Guidelines, 2021 — Department of Science and Technology
Official Problem Statement — sih.gov.in/sih2026PS — SIH26002

Supporting research (cited on the pitch deck, not build infrastructure):
Mathew et al. (2014), "Rainfall threshold-based landslide early warning,
  Garhwal Himalaya" — Landslides, 11(4), 575–588
Mudliar and Donner (2015), "IVR as a participatory medium: The case of
  CGNet Swara in India" — Mobile Media and Communication
Borowski and Gora (2020), "Hybrid Quantum Annealing Algorithms for
  Vehicle Routing Problem" — ICCS 2020
```

---

## 17. Open Items — not yet done, still the team's responsibility

- Actually fork and run `dwave-examples/mvrp` end to end before relying on it live — feasibility was verified via documentation research, not by executing it ourselves
- Confirm GSI data completeness for Aizawl specifically, first-hand, before building the live demo on it
- Confirm MongoDB hosting region if this ever moves past hackathon stage
- Get a teammate with quantum background to sanity-check the actual QUBO formulation

---

## Revision Note

This document consolidates and supersedes the earlier `SIH26002_Build_Plan.md` and `SIH26002_Master_Plan.html` — tech stack updated to MERN + Python microservice, licensing and legal verification added, demo district and stakeholder precision corrections included.
