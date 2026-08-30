const { inMemoryStore, isConnected } = require('../config/db');
const FieldReport = require('../models/FieldReport');
const spatialService = require('../services/spatialService');
const ivrVoiceService = require('../services/ivrVoiceService');

const submitReport = async (req, res) => {
  try {
    const {
      reporter_type = 'field_official',
      reporter_id = 'officer_azl_01',
      reporter_name = 'Field Official (Aizawl District)',
      latitude,
      longitude,
      category = 'landslide',
      severity = 'HIGH',
      description,
      photo_url = null,
      synced_offline = false
    } = req.body;

    if (!latitude || !longitude || !description) {
      return res.status(400).json({ error: "latitude, longitude, and description are required" });
    }

    const coords = [parseFloat(longitude), parseFloat(latitude)];
    const nearestMatch = spatialService.findNearestSegment(coords, inMemoryStore.roadSegments, 500);

    const newReport = {
      _id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      reporter_type,
      reporter_id,
      reporter_name,
      location: {
        type: 'Point',
        coordinates: coords
      },
      nearest_segment_id: nearestMatch.segment ? nearestMatch.segment.osm_way_id : null,
      nearest_segment_name: nearestMatch.segment ? nearestMatch.segment.name : "Unmapped Sector",
      distance_to_segment_m: nearestMatch.distanceMeters,
      category,
      severity,
      description,
      photo_url,
      synced_offline: Boolean(synced_offline),
      verified_by_authority: true,
      submitted_at: new Date().toISOString()
    };

    if (isConnected()) {
      try {
        await FieldReport.create(newReport);
      } catch (err) {}
    }
    
    inMemoryStore.fieldReports.unshift(newReport);

    res.status(201).json({
      status: "success",
      message: "Field report recorded and spatially joined to road segment.",
      report: newReport
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getReports = async (req, res) => {
  try {
    if (isConnected()) {
      try {
        const reports = await FieldReport.find().sort({ submitted_at: -1 }).limit(50);
        if (reports.length > 0) return res.json({ total: reports.length, reports });
      } catch (err) {}
    }
    res.json({
      total: inMemoryStore.fieldReports.length,
      reports: inMemoryStore.fieldReports
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Interactive Virtual IVR Call Simulator
const simulateIVRCall = async (req, res) => {
  try {
    const { caller_number, language = 'hi', selection_code = '1', voice_note_text = null } = req.body;
    
    const callResult = ivrVoiceService.simulateVoiceCall({
      callerNumber: caller_number,
      language,
      selectionCode: selection_code,
      audioVoiceNoteText: voice_note_text
    });

    // Auto-pin into reports with spatial join
    const nearestMatch = spatialService.findNearestSegment(callResult.spatial_coordinate_approx, inMemoryStore.roadSegments, 500);

    const ivrReport = {
      _id: `rep_ivr_${Date.now()}`,
      reporter_type: 'ivr',
      reporter_id: callResult.caller_number,
      reporter_name: `IVR Caller (${callResult.caller_number})`,
      location: {
        type: 'Point',
        coordinates: callResult.spatial_coordinate_approx
      },
      nearest_segment_id: nearestMatch.segment?.osm_way_id || "way_azl_central_04",
      nearest_segment_name: nearestMatch.segment?.name || "Aizawl Corridor",
      distance_to_segment_m: nearestMatch.distanceMeters || 35,
      category: callResult.category,
      severity: callResult.severity,
      description: `[IVR ${language.toUpperCase()}] ${callResult.transcribed_text}`,
      photo_url: null,
      synced_offline: false,
      verified_by_authority: false,
      submitted_at: new Date().toISOString()
    };

    inMemoryStore.fieldReports.unshift(ivrReport);

    res.json({
      status: "success",
      call_metadata: callResult,
      pinned_report: ivrReport
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const handleIVRCallback = async (req, res) => {
  res.type('text/xml');
  res.send(`
    <Response>
      <Say language="hi-IN">Aapki report darj kar li gayi hai. MDoNER Accessibility Command Centre me bhej di gayi hai.</Say>
      <Say language="en-IN">Thank you. Your hazard report has been logged in the Aizawl command center.</Say>
      <Hangup/>
    </Response>
  `);
};

module.exports = {
  submitReport,
  getReports,
  simulateIVRCall,
  handleIVRCallback
};
