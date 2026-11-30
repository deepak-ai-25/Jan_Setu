import React, { useState, useEffect } from 'react';
import { Scheme, EligibilityResult, Language, CitizenProfile } from '../types';
import { listSchemes, checkEligibility, getCitizenProfile } from '../services/api';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Layers,
  FileCheck
} from 'lucide-react';

interface EligibilityCheckerViewProps {
  language: Language;
  preselectedScheme?: Scheme | null;
  onGenerateActionCard: (schemeSlugOrId: string | number) => void;
  onUploadDocs: () => void;
}

export const EligibilityCheckerView: React.FC<EligibilityCheckerViewProps> = ({
  language,
  preselectedScheme,
  onGenerateActionCard,
  onUploadDocs
}) => {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState<number>(preselectedScheme?.id || 1);
  const [profile, setProfile] = useState<Partial<CitizenProfile>>({
    state: 'Karnataka',
    age: 20,
    annual_income: 75000,
    caste_category: 'SC',
    occupation: 'Student',
    is_student: true,
    land_holding_acres: 0.0
  });
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSchemesAndProfile();
  }, []);

  const loadSchemesAndProfile = async () => {
    try {
      const schemesList = await listSchemes();
      setSchemes(schemesList);
      if (schemesList.length > 0 && !preselectedScheme) {
        setSelectedSchemeId(schemesList[0].id);
      }

      const p = await getCitizenProfile();
      if (p) {
        setProfile({
          state: p.state || 'Karnataka',
          age: p.age || 20,
          annual_income: p.annual_income || 75000,
          caste_category: p.caste_category || 'SC',
          occupation: p.occupation || 'Student',
          is_student: p.is_student ?? true,
          land_holding_acres: p.land_holding_acres || 0.0
        });
      }
    } catch {
      // Guest mode profile fallback
    }
  };

  const handleRunEvaluation = async () => {
    setLoading(true);
    try {
      const res = await checkEligibility({
        scheme_id: selectedSchemeId,
        profile_override: profile
      });
      setResult(res);
    } catch (err: any) {
      alert(`Error calculating eligibility: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSchemeId) {
      handleRunEvaluation();
    }
  }, [selectedSchemeId]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-amber-50 text-xs font-bold text-amber-900 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Deterministic Python Rules Engine</span>
        </div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          AI Eligibility Verification Engine
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Accurate calculation evaluated directly against statutory government parameters—zero LLM hallucinations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scheme Selector & Profile Parameters Form */}
        <div className="lg:col-span-1 space-y-4">
          {/* Scheme Selector */}
          <div className="border border-stone-900 rounded-lg bg-white p-4 shadow-gov">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
              Select Target Government Scheme:
            </label>
            <select
              value={selectedSchemeId}
              onChange={(e) => setSelectedSchemeId(Number(e.target.value))}
              className="w-full p-2.5 text-xs sm:text-sm border border-stone-800 rounded bg-[#FBF9F5] font-semibold text-[#0F1D36] focus:outline-none"
            >
              {schemes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.scheme_name}
                </option>
              ))}
            </select>
          </div>

          {/* Citizen Parameters Form */}
          <div className="border border-stone-900 rounded-lg bg-white p-4 shadow-gov space-y-3">
            <h3 className="font-serif font-bold text-sm text-[#0F1D36] border-b border-stone-200 pb-1.5">
              Citizen Criteria Parameters
            </h3>

            {/* Domicile State */}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Domicile State:</label>
              <input
                type="text"
                value={profile.state || ''}
                onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                className="w-full p-2 text-xs border border-stone-300 rounded"
              />
            </div>

            {/* Age */}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Age (Years):</label>
              <input
                type="number"
                value={profile.age ?? ''}
                onChange={(e) => setProfile({ ...profile, age: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="e.g. 19"
                className="w-full p-2 text-xs border border-stone-300 rounded"
              />
            </div>

            {/* Annual Income */}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Annual Family Income (₹):</label>
              <input
                type="number"
                value={profile.annual_income ?? ''}
                onChange={(e) => setProfile({ ...profile, annual_income: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="e.g. 75000"
                className="w-full p-2 text-xs border border-stone-300 rounded"
              />
            </div>

            {/* Social Category */}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Social Category (Caste Group):</label>
              <select
                value={profile.caste_category || 'SC'}
                onChange={(e) => setProfile({ ...profile, caste_category: e.target.value })}
                className="w-full p-2 text-xs border border-stone-300 rounded"
              >
                <option value="SC">SC (Scheduled Caste)</option>
                <option value="ST">ST (Scheduled Tribe)</option>
                <option value="Cat-1">Category-1 (OBC)</option>
                <option value="2A">Category 2A</option>
                <option value="2B">Category 2B</option>
                <option value="3A">Category 3A</option>
                <option value="3B">Category 3B</option>
                <option value="General">General / Open</option>
              </select>
            </div>

            {/* Occupation */}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Occupation:</label>
              <select
                value={profile.occupation || 'Student'}
                onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                className="w-full p-2 text-xs border border-stone-300 rounded"
              >
                <option value="Student">Student (Post-Matric / Higher Ed)</option>
                <option value="Senior Citizen / Retired">Senior Citizen / Retired</option>
                <option value="Farmer">Farmer (Landholder)</option>
                <option value="Daily Wage / Laborer">Daily Wage / Laborer</option>
                <option value="Self-Employed">Self-Employed / Other</option>
              </select>
            </div>

            {/* Student Checkbox */}
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="is_student"
                checked={profile.is_student || false}
                onChange={(e) => setProfile({ ...profile, is_student: e.target.checked })}
                className="rounded border-stone-400"
              />
              <label htmlFor="is_student" className="text-xs text-stone-700 font-medium">
                Enrolled in recognized post-matric course
              </label>
            </div>

            <button
              onClick={handleRunEvaluation}
              disabled={loading}
              className="w-full mt-2 py-2.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov-sm hover:bg-[#182C4F]"
            >
              {loading ? 'Evaluating Rules...' : 'Re-Evaluate Eligibility'}
            </button>
          </div>
        </div>

        {/* Right Column: Deterministic Assessment Result Display */}
        <div className="lg:col-span-2">
          {result ? (
            <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg space-y-5">
              {/* Status Header Badge */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-bold block">
                    Statutory Determination Result
                  </span>
                  <h2 className="font-serif font-black text-xl text-[#0F1D36]">
                    {result.scheme_name}
                  </h2>
                </div>

                <div
                  className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border flex items-center space-x-1.5 ${
                    result.status === 'Potentially Eligible'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-600'
                      : result.status === 'Not Eligible'
                      ? 'bg-red-100 text-red-900 border-red-600'
                      : 'bg-amber-100 text-amber-900 border-amber-600'
                  }`}
                >
                  {result.status === 'Potentially Eligible' && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  {result.status === 'Not Eligible' && <XCircle className="w-4 h-4 text-red-700" />}
                  {result.status === 'Insufficient Information' && <HelpCircle className="w-4 h-4 text-amber-700" />}
                  <span>{result.status}</span>
                </div>
              </div>

              {/* Explanation Summary */}
              <div className="p-3.5 bg-[#FBF9F5] border border-stone-300 rounded text-xs text-stone-800 leading-relaxed font-medium">
                {result.explanation}
              </div>

              {/* Conditions Satisfied */}
              {result.conditions_satisfied.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2 flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Conditions Satisfied ({result.conditions_satisfied.length}):</span>
                  </h4>
                  <div className="space-y-1.5">
                    {result.conditions_satisfied.map((cond, idx) => (
                      <div key={idx} className="text-xs bg-emerald-50/60 p-2 rounded border border-emerald-200 text-stone-800">
                        {cond}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions Not Satisfied */}
              {result.conditions_not_satisfied.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 mb-2 flex items-center space-x-1">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>Unmet Statutory Criteria ({result.conditions_not_satisfied.length}):</span>
                  </h4>
                  <div className="space-y-1.5">
                    {result.conditions_not_satisfied.map((cond, idx) => (
                      <div key={idx} className="text-xs bg-red-50 p-2 rounded border border-red-200 text-red-900">
                        {cond}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Information */}
              {result.missing_information.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2 flex items-center space-x-1">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Missing Profile Details ({result.missing_information.length}):</span>
                  </h4>
                  <div className="space-y-1.5">
                    {result.missing_information.map((info, idx) => (
                      <div key={idx} className="text-xs bg-amber-50 p-2 rounded border border-amber-200 text-amber-950 font-medium">
                        {info}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Document Readiness Checklist */}
              <div className="border-t border-stone-200 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                  Mandatory Document Readiness
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {result.required_documents.map((doc, idx) => {
                    const isAvailable = result.available_documents.includes(doc);
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded border flex items-center justify-between ${
                          isAvailable
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                            : 'bg-red-50 border-red-300 text-red-950 font-medium'
                        }`}
                      >
                        <span className="capitalize">{doc.replace(/_/g, ' ')}</span>
                        <span className="text-[10px] uppercase font-bold">
                          {isAvailable ? '✓ Ready' : '✗ Missing'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-stone-200 pt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => onGenerateActionCard(result.scheme_id)}
                  className="px-4 py-2.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F] flex items-center space-x-1.5"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Generate Seva Action Card</span>
                </button>

                {result.missing_documents.length > 0 && (
                  <button
                    onClick={onUploadDocs}
                    className="px-3.5 py-2.5 bg-white text-stone-800 text-xs font-bold rounded border border-stone-800 shadow-gov hover:bg-stone-100"
                  >
                    Upload Missing Documents
                  </button>
                )}

                <a
                  href={result.official_application_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2.5 bg-blue-900 text-white text-xs font-bold rounded shadow-gov hover:bg-blue-800 flex items-center space-x-1"
                >
                  <span>Official Application Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Statutory Disclaimer */}
              <div className="p-3 bg-stone-100 rounded border border-stone-300 text-[11px] text-stone-600 italic">
                {result.disclaimer}
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-stone-400 rounded-lg p-12 text-center text-stone-500">
              Select a scheme on the left and click 'Evaluate Eligibility'.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
