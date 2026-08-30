import React, { useState } from 'react';
import { apiService } from '../services/api';
import { 
  PhoneCall, 
  PhoneForwarded, 
  Mic, 
  Volume2, 
  CheckCircle2, 
  Globe2, 
  Sparkles,
  MapPin
} from 'lucide-react';

export default function IVRStudio({ onReportPinned }) {
  const [callerNumber, setCallerNumber] = useState('+91 98620 44812');
  const [language, setLanguage] = useState('hi');
  const [selectionCode, setSelectionCode] = useState('1');
  const [voiceText, setVoiceText] = useState('Durtlang Hills road has experienced a heavy mudslide. Essential supply trucks cannot pass.');
  const [isCalling, setIsCalling] = useState(false);
  const [callResult, setCallResult] = useState(null);

  const handleSimulateCall = async () => {
    setIsCalling(true);
    setCallResult(null);

    try {
      // Simulate synthetic audio call ring
      const synth = window.speechSynthesis;
      if (synth) {
        const spokenText = language === 'hi'
          ? "आपकी भूस्खलन रिपोर्ट आइजोल कमांड सेंटर में दर्ज कर ली गई है।"
          : "Your hazard report has been transcribed and pinned on the GIS Command Map.";
        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
        synth.speak(utterance);
      }

      const res = await apiService.simulateIVRCall({
        caller_number: callerNumber,
        language,
        selection_code: selectionCode,
        voice_note_text: voiceText
      });

      setCallResult(res.data);
      if (onReportPinned && res.data.pinned_report) {
        onReportPinned(res.data.pinned_report);
      }
    } catch (err) {
      console.error("IVR simulation error:", err);
    } finally {
      setIsCalling(false);
    }
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700 pb-3">
        <div className="flex items-center space-x-2">
          <PhoneCall className="w-5 h-5 text-sky-400" />
          <h3 className="font-bold text-sm text-white">Citizen Missed-Call & IVR Voice Studio</h3>
        </div>
        <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded font-mono">
          SRS §13 Differentiator
        </span>
      </div>

      <p className="text-xs text-slate-300">
        Empowers non-smartphone and low-literacy citizens/drivers to report road washouts with a single missed call, auto-transcribed and mapped instantly.
      </p>

      {/* Simulator Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Caller Details & Language */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Simulated Caller Phone Number</label>
            <input
              type="text"
              value={callerNumber}
              onChange={(e) => setCallerNumber(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Voice Helpline Language</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'hi', label: 'हिन्दी (Hindi)' },
                { code: 'en', label: 'English' },
                { code: 'mizo', label: 'Mizo' }
              ].map(item => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`p-1.5 text-xs rounded border text-center transition-colors ${
                    language === item.code 
                      ? 'bg-sky-600 text-white border-sky-400 font-bold' 
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">DTMF Keypad Code Selected</label>
            <select
              value={selectionCode}
              onChange={(e) => setSelectionCode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="1">Key 1 — Landslide / Mountain Collapse (Critical)</option>
              <option value="2">Key 2 — Blocked Road / Waterlogging (High)</option>
              <option value="3">Key 3 — Culvert Breach / Bridge Damage (Critical)</option>
            </select>
          </div>
        </div>

        {/* Voice Note Transcription */}
        <div className="space-y-3 flex flex-col">
          <label className="block text-[11px] font-semibold text-slate-400 mb-1 flex items-center justify-between">
            <span className="flex items-center">
              <Mic className="w-3.5 h-3.5 mr-1 text-red-400 animate-pulse" />
              Simulated Voice Audio Recording
            </span>
            <span className="text-[10px] text-slate-500 font-mono">14.2s duration</span>
          </label>

          <textarea
            rows="4"
            value={voiceText}
            onChange={(e) => setVoiceText(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 placeholder-slate-500"
          />

          <button
            type="button"
            disabled={isCalling}
            onClick={handleSimulateCall}
            className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg flex items-center justify-center space-x-2 text-xs transition-all"
          >
            <PhoneForwarded className="w-4 h-4" />
            <span>{isCalling ? "Dialing & Transcribing..." : "Simulate Incoming IVR Missed-Call"}</span>
          </button>
        </div>

      </div>

      {/* Live Call Result & Map Pinning Receipt */}
      {callResult && (
        <div className="bg-emerald-950/40 border border-emerald-800/80 p-3.5 rounded-xl space-y-2 text-xs">
          <div className="flex items-center justify-between text-emerald-300 font-bold">
            <span className="flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-400" />
              IVR Voice Call Processed &amp; Spatially Linked!
            </span>
            <span className="font-mono text-[10px] bg-emerald-900/60 px-2 py-0.5 rounded">
              AI Confidence: {(callResult.call_metadata.ai_confidence_score * 100).toFixed(0)}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 bg-slate-950/60 p-2.5 rounded-lg font-mono text-[11px] border border-emerald-900/40">
            <div>
              <span className="text-slate-500 block text-[10px]">Caller:</span>
              <span className="text-white font-bold">{callResult.call_metadata.caller_number}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Nearest Road Link:</span>
              <span className="text-sky-300 font-bold">{callResult.pinned_report.nearest_segment_name}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500 block text-[10px]">Speech-to-Text Transcription:</span>
              <span className="text-emerald-200">"{callResult.call_metadata.transcribed_text}"</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

