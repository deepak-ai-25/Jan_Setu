import React, { useState, useEffect } from 'react';
import { GrievanceRecord, Language } from '../types';
import {
  draftGrievance,
  submitGrievance,
  listCitizenGrievances,
  trackGrievanceByRef
} from '../services/api';
import {
  AlertCircle,
  Mic,
  MicOff,
  Send,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Printer,
  Copy,
  Search,
  Sparkles
} from 'lucide-react';

interface GrievanceDashboardViewProps {
  language: Language;
}

export const GrievanceDashboardView: React.FC<GrievanceDashboardViewProps> = ({ language }) => {
  const [statement, setStatement] = useState('');
  const [department, setDepartment] = useState('Food, Civil Supplies and Consumer Affairs');
  const [location, setLocation] = useState('Taluk / District Office');
  const [relief, setRelief] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [draft, setDraft] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [grievances, setGrievances] = useState<GrievanceRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'history' | 'track'>('create');
  const [trackRefInput, setTrackRefInput] = useState('');
  const [trackedRecord, setTrackedRecord] = useState<GrievanceRecord | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    loadGrievances();
  }, []);

  const loadGrievances = async () => {
    try {
      const list = await listCitizenGrievances();
      setGrievances(list);
    } catch {
      // Guest or offline
    }
  };

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) return;

    setDrafting(true);
    try {
      const res = await draftGrievance({
        citizen_statement: statement,
        department,
        location,
        relief_sought: relief || undefined
      });
      setDraft(res);
    } catch (err: any) {
      alert(`Error formulating draft: ${err.message}`);
    } finally {
      setDrafting(false);
    }
  };

  const handleSubmitComplaint = async () => {
    if (!draft) return;
    setSubmitting(true);
    try {
      await submitGrievance({
        department: draft.department,
        title: draft.title,
        details: draft.details,
        location: draft.location,
        relief_sought: draft.relief_sought
      });
      setDraft(null);
      setStatement('');
      loadGrievances();
      setActiveTab('history');
    } catch (err: any) {
      alert(`Submission error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackRefInput.trim()) return;
    try {
      const res = await trackGrievanceByRef(trackRefInput.trim());
      setTrackedRecord(res);
    } catch (err: any) {
      alert(err.message || 'Tracking reference not found');
    }
  };

  // Voice recording toggle for grievance
  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Please type your statement.");
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setStatement((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsRecording(false);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-red-50 text-xs font-bold text-red-900 mb-2">
          <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          <span>Statutory Citizen Charter & Sakala Redressal</span>
        </div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          Grievance Intelligence & Complaint Formulator
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Describe any public service grievance. Jan Setu identifies the responsible department and drafts a legally structured complaint under the Sakala Guarantee of Services Act.
        </p>

        {/* Tab Buttons */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-3 py-1.5 text-xs font-bold rounded border ${
              activeTab === 'create'
                ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                : 'bg-white text-stone-700 border-stone-300'
            }`}
          >
            Draft New Complaint
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 text-xs font-bold rounded border ${
              activeTab === 'history'
                ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                : 'bg-white text-stone-700 border-stone-300'
            }`}
          >
            My Filed Complaints ({grievances.length})
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-3 py-1.5 text-xs font-bold rounded border ${
              activeTab === 'track'
                ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                : 'bg-white text-stone-700 border-stone-300'
            }`}
          >
            Track Reference
          </button>
        </div>
      </div>

      {/* CREATE TAB */}
      {activeTab === 'create' && (
        <div className="space-y-6">
          {/* Input Form */}
          <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov space-y-4">
            <h3 className="font-serif font-bold text-base text-[#0F1D36] border-b border-stone-200 pb-2">
              Citizen Incident Description
            </h3>

            {/* Department Selection */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Responsible Government Department:
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full p-2.5 text-xs sm:text-sm border border-stone-800 rounded bg-[#FBF9F5] text-stone-900 font-semibold"
              >
                <option value="Food, Civil Supplies and Consumer Affairs">Food, Civil Supplies and Consumer Affairs (Ration, Anna Bhagya, Fair Price Shops)</option>
                <option value="Social Welfare & Backward Classes">Social Welfare & Backward Classes (SSP Scholarship delays, Hostels)</option>
                <option value="Revenue Department">Revenue Department (Nadakacheri, Caste/Income certificates, Sandhya Suraksha, Bhoomi)</option>
                <option value="Panchayati Raj & Rural Development">Panchayati Raj & Rural Development (e-Swathu, Grama One, rural roads)</option>
              </select>
            </div>

            {/* Statement & Voice Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-700">
                  Describe the Issue in Detail (Voice or Text):
                </label>
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded border flex items-center space-x-1 ${
                    isRecording
                      ? 'bg-red-600 text-white border-red-800 animate-pulse'
                      : 'bg-stone-100 text-stone-700 border-stone-400 hover:bg-stone-200'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5 text-red-600" />
                  <span>{isRecording ? 'Listening...' : 'Record by Voice'}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="e.g. The fair price shop dealer in Haliyal taluk is demanding extra money and refused to give the monthly rice entitlement for August and September..."
                className="w-full p-3 text-xs sm:text-sm border border-stone-800 rounded bg-white text-stone-900 focus:outline-none"
              />
            </div>

            {/* Location & Relief */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Location of Incident / Taluk:</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Haliyal Taluk, Uttara Kannada"
                  className="w-full p-2 border border-stone-300 rounded"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Specific Relief Sought:</label>
                <input
                  type="text"
                  value={relief}
                  onChange={(e) => setRelief(e.target.value)}
                  placeholder="e.g. Urgent inspection and delivery of pending ration quota"
                  className="w-full p-2 border border-stone-300 rounded"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateDraft}
              disabled={drafting || !statement.trim()}
              className="w-full py-3 bg-[#0F1D36] text-white text-xs sm:text-sm font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F]"
            >
              {drafting ? 'Formulating Structured Legal Grievance...' : 'Generate Formal Legal Grievance Letter'}
            </button>
          </div>

          {/* Formulated Formal Complaint Draft */}
          {draft && (
            <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-stone-500">
                    Formulated Grievance Draft
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#0F1D36]">
                    {draft.title}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(draft.details);
                    alert("Grievance letter text copied to clipboard!");
                  }}
                  className="p-1.5 rounded border border-stone-800 text-stone-700 hover:bg-stone-100 flex items-center space-x-1 text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </button>
              </div>

              {/* Editable Formal Letter Body */}
              <div className="p-4 bg-[#FBF9F5] border border-stone-300 rounded font-mono text-xs whitespace-pre-wrap leading-relaxed text-stone-900">
                {draft.details}
              </div>

              {/* Demo Mode Notice */}
              <div className="p-3 bg-amber-50 rounded border border-amber-300 text-xs text-amber-950 font-medium">
                {draft.disclaimer_notice}
              </div>

              {/* Submission Action */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={draft.portal_info?.portal_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-blue-900 text-white text-xs font-bold rounded shadow-gov hover:bg-blue-800 flex items-center space-x-1"
                >
                  <span>Submit Directly to {draft.portal_info?.name}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={handleSubmitComplaint}
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F]"
                >
                  {submitting ? 'Submitting...' : 'Save & Track on Jan Setu Dashboard'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {grievances.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-300 rounded-lg p-6">
              <p className="text-stone-600 text-sm font-semibold">No complaints filed yet.</p>
            </div>
          ) : (
            grievances.map((g) => (
              <div
                key={g.id}
                className="border-2 border-stone-900 rounded-lg bg-white p-5 shadow-gov space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">
                      REF: {g.tracking_ref}
                    </span>
                    <h3 className="font-serif font-black text-base text-[#0F1D36]">
                      {g.title}
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-300 rounded w-fit">
                    {g.status}
                  </span>
                </div>

                <div className="text-xs text-stone-600">
                  <strong>Department:</strong> {g.department} • <strong>Filed:</strong> {new Date(g.created_at).toLocaleDateString()}
                </div>

                {/* Simulated Timeline */}
                <div className="p-3 bg-[#FBF9F5] rounded border border-stone-200 space-y-2 text-xs">
                  <span className="font-bold text-[11px] uppercase tracking-wider text-stone-500 block">
                    Tracking Timeline (Simulated):
                  </span>
                  {g.status_timeline.map((step, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <Clock className="w-3.5 h-3.5 text-blue-800 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-stone-900">{step.status}</span>
                        <span className="text-stone-500 text-[11px] ml-1.5">({step.timestamp})</span>
                        <p className="text-stone-600 text-[11px] mt-0.5">{step.remarks}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-2 bg-stone-100 rounded text-[11px] text-stone-500 italic">
                  {g.disclaimer_notice}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TRACK TAB */}
      {activeTab === 'track' && (
        <div className="space-y-6">
          <form onSubmit={handleTrackSearch} className="flex items-center space-x-2">
            <input
              type="text"
              value={trackRefInput}
              onChange={(e) => setTrackRefInput(e.target.value)}
              placeholder="Enter reference number (e.g. DEMO-GRV-2026-391022)..."
              className="flex-1 p-3 text-xs sm:text-sm border border-stone-800 rounded bg-white"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-[#0F1D36] text-white text-xs sm:text-sm font-bold rounded shadow-gov"
            >
              Track
            </button>
          </form>

          {trackedRecord && (
            <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg space-y-3">
              <span className="text-xs font-mono font-bold text-stone-500">
                STATUS REPORT: {trackedRecord.tracking_ref}
              </span>
              <h3 className="font-serif font-black text-lg text-[#0F1D36]">
                {trackedRecord.title}
              </h3>
              <div className="text-xs font-semibold text-stone-700">
                Status: <span className="text-amber-800 font-bold">{trackedRecord.status}</span>
              </div>
              <div className="space-y-2 pt-2 border-t border-stone-200">
                {trackedRecord.status_timeline.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-stone-50 text-xs border border-stone-200">
                    <span className="font-bold">{item.status}</span> ({item.timestamp}): {item.remarks}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
