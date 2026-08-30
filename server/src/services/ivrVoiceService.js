// IVR & Voice Studio Service for low-literacy, non-smartphone citizen reporting (SRS §13 Differentiator)

class IVRVoiceService {
  constructor() {
    this.voicePrompts = {
      en: {
        greeting: "Welcome to MDoNER Emergency Road Incident Helpline.",
        instruction: "Press 1 for Landslide, 2 for Road Blockage, 3 for Bridge Damage, or speak your location.",
        confirmation: "Thank you. Your voice note has been transcribed and pinned on the Aizawl GIS Command Map."
      },
      hi: {
        greeting: "पूर्वोत्तर क्षेत्र सड़क आपातकालीन सेवा में आपका स्वागत है।",
        instruction: "भूस्खलन के लिए 1, मार्ग अवरोध के लिए 2, पुल क्षति के लिए 3 दबाएं या अपना संदेश बोलें।",
        confirmation: "धन्यवाद। आपकी रिपोर्ट दर्ज कर ली गई है और GIS मानचित्र पर पिन कर दी गई है।"
      },
      mizo: {
        greeting: "MDoNER Kawng Chhiatna Helpline ah kan lo lawm a che.",
        instruction: "Leimin tan 1, Kawng Ping tan 2, Lei Chhia tan 3 hmet rawh.",
        confirmation: "Ka lawm e. I thil tawn hi Command Map ah tarlan a ni e."
      }
    };
  }

  getPrompts(lang = 'en') {
    return this.voicePrompts[lang] || this.voicePrompts.en;
  }

  simulateVoiceCall({ callerNumber, language = 'hi', selectionCode = '1', audioVoiceNoteText = null }) {
    const categoryMap = {
      "1": { category: "landslide", severity: "CRITICAL", text: "Massive mudslide and boulder fall blocking roadway." },
      "2": { category: "blocked_road", severity: "HIGH", text: "Fallen trees and waterlogging halting transit." },
      "3": { category: "damaged_bridge", severity: "CRITICAL", text: "Culvert breach and road subsidence near cliff edge." }
    };

    const detected = categoryMap[selectionCode] || categoryMap["1"];
    const transcription = audioVoiceNoteText || detected.text;

    return {
      call_id: `call_${Date.now()}`,
      caller_number: callerNumber || "+91-9862-550192",
      language_detected: language,
      dtmf_code: selectionCode,
      category: detected.category,
      severity: detected.severity,
      transcribed_text: transcription,
      audio_duration_sec: 14,
      ai_confidence_score: 0.96,
      spatial_coordinate_approx: [92.7315 + (Math.random() - 0.5) * 0.015, 23.7542 + (Math.random() - 0.5) * 0.015],
      call_timestamp: new Date().toISOString()
    };
  }
}

module.exports = new IVRVoiceService();

