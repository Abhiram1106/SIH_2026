const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isConnected = false;
let inMemoryStore = {
  districts: [],
  roadSegments: [],
  fieldReports: [],
  quantumJobs: [],
  alerts: []
};

// Initialize in-memory store from GeoJSON and multi-district datasets
const loadSeedData = () => {
  try {
    const districtsPath = path.join(__dirname, '../../../data/ner_districts.json');
    if (fs.existsSync(districtsPath)) {
      inMemoryStore.districts = JSON.parse(fs.readFileSync(districtsPath, 'utf-8')).districts;
    }

    const aizawlPath = path.join(__dirname, '../../../data/aizawl_roads.geojson');
    if (fs.existsSync(aizawlPath)) {
      const geojson = JSON.parse(fs.readFileSync(aizawlPath, 'utf-8'));
      const azlSegs = geojson.features.map((f, idx) => ({
        _id: `seg_azl_${idx + 1}`,
        osm_way_id: f.properties.osm_way_id,
        name: f.properties.name,
        district: "Aizawl",
        state: "Mizoram",
        road_class: f.properties.road_class || "secondary",
        slope_deg: f.properties.slope_deg || 30.0,
        historical_landslide_density: f.properties.historical_landslide_density || 0.5,
        baseline_rainfall_mm: f.properties.baseline_rainfall_mm || 10.0,
        current_rainfall_mm: f.properties.baseline_rainfall_mm || 10.0,
        length_km: f.properties.length_km || 3.0,
        elevation_m: 1132,
        geometry: f.geometry,
        current_risk_score: 0.18,
        is_flagged: false,
        risk_factors: { rainfall_norm: 0.1, slope_norm: 0.4, landslide_density_norm: 0.3 },
        shap_attribution: { rainfall_pct: 35.0, slope_pct: 40.0, landslide_history_pct: 25.0 },
        last_scored_at: new Date().toISOString()
      }));
      inMemoryStore.roadSegments.push(...azlSegs);
    }

    const multiDistPath = path.join(__dirname, '../../../data/multi_district_roads.json');
    if (fs.existsSync(multiDistPath)) {
      const multiData = JSON.parse(fs.readFileSync(multiDistPath, 'utf-8'));
      Object.entries(multiData).forEach(([distName, segList]) => {
        segList.forEach((s, idx) => {
          inMemoryStore.roadSegments.push({
            _id: `seg_${distName.toLowerCase()}_${idx + 1}`,
            osm_way_id: s.osm_way_id,
            name: s.name,
            district: distName,
            road_class: s.road_class || "secondary",
            slope_deg: s.slope_deg || 35.0,
            historical_landslide_density: s.historical_landslide_density || 0.6,
            baseline_rainfall_mm: s.baseline_rainfall_mm || 15.0,
            current_rainfall_mm: s.baseline_rainfall_mm || 15.0,
            length_km: s.length_km || 5.0,
            elevation_m: s.elevation_m || 1200,
            geometry: s.geometry,
            current_risk_score: 0.22,
            is_flagged: false,
            risk_factors: { rainfall_norm: 0.15, slope_norm: 0.45, landslide_density_norm: 0.35 },
            shap_attribution: { rainfall_pct: 30.0, slope_pct: 45.0, landslide_history_pct: 25.0 },
            last_scored_at: new Date().toISOString()
          });
        });
      });
    }

    console.log(`[DB] Loaded ${inMemoryStore.roadSegments.length} road segments across 8 NER districts.`);
  } catch (err) {
    console.error("[DB] Error loading seed data:", err.message);
  }
};

const connectDB = async () => {
  loadSeedData();
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ner_accessibility';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
    isConnected = true;
    console.log(`[DB] Connected to MongoDB at ${mongoUri}`);
  } catch (err) {
    console.warn(`[DB] MongoDB offline (${err.message}). Using high-performance in-memory datastore.`);
    isConnected = false;
  }
};

module.exports = {
  connectDB,
  isConnected: () => isConnected,
  inMemoryStore
};
