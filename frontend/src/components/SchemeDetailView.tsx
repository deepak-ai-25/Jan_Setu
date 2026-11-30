import React from 'react';
import { Scheme, Language } from '../types';
import {
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Building,
  FileText,
  CheckCircle2,
  AlertCircle,
  Share2
} from 'lucide-react';

interface SchemeDetailViewProps {
  scheme: Scheme;
  language: Language;
  onBack: () => void;
  onCheckEligibility: (scheme: Scheme) => void;
  onUploadDocs: () => void;
}

export const SchemeDetailView: React.FC<SchemeDetailViewProps> = ({
  scheme,
  language,
  onBack,
  onCheckEligibility,
  onUploadDocs
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center space-x-1.5 text-xs font-bold text-stone-700 hover:text-stone-950 uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Services</span>
      </button>

      {/* Main Detail Card */}
      <div className="border-2 border-stone-900 rounded-lg bg-white p-6 sm:p-8 shadow-gov-lg">
        {/* Department & State Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4 mb-4">
          <div className="flex items-center space-x-2 text-xs text-stone-600 font-semibold">
            <Building className="w-4 h-4 text-[#0F1D36]" />
            <span>{scheme.department}</span>
            <span>•</span>
            <span className="font-bold text-stone-900">{scheme.state}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded font-semibold">
              Verified: {scheme.last_verified_date}
            </span>
          </div>
        </div>

        {/* Title */}
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          {language === 'kn' && scheme.scheme_name_kn ? scheme.scheme_name_kn : scheme.scheme_name}
        </h1>
        <div className="text-xs font-mono text-stone-500 uppercase tracking-wider mt-1">
          Category: {scheme.category}
        </div>

        {/* Description */}
        <div className="mt-4 text-sm text-stone-700 leading-relaxed">
          {language === 'kn' && scheme.description_kn ? scheme.description_kn : scheme.description}
        </div>

        {/* Entitlement Highlight Box */}
        {scheme.benefit_details && (
          <div className="mt-6 p-4 bg-[#F4F0E8] border border-stone-800 rounded">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#0F1D36]">
              Statutory Entitlement & Benefits
            </h3>
            <p className="text-sm font-semibold text-stone-900 mt-1">
              {scheme.benefit_details}
            </p>
          </div>
        )}

        {/* Statutory Eligibility Conditions Grid */}
        <div className="mt-6 border-t border-stone-200 pt-6">
          <h3 className="font-serif font-black text-lg text-[#0F1D36] mb-3">
            Who Can Apply (Statutory Parameters)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 border border-stone-300 rounded bg-[#FBF9F5]">
              <span className="font-bold text-stone-500 block">Age Condition</span>
              <span className="font-semibold text-stone-900 text-sm">
                {scheme.rules?.min_age !== undefined || scheme.rules?.max_age !== undefined
                  ? `${scheme.rules.min_age || 0} to ${scheme.rules.max_age || 'Any'} years`
                  : 'No specific age limit'}
              </span>
            </div>

            <div className="p-3 border border-stone-300 rounded bg-[#FBF9F5]">
              <span className="font-bold text-stone-500 block">Annual Income Ceiling</span>
              <span className="font-semibold text-stone-900 text-sm">
                {scheme.rules?.max_income
                  ? `Up to ₹${scheme.rules.max_income.toLocaleString('en-IN')} per annum`
                  : 'No statutory income ceiling'}
              </span>
            </div>

            <div className="p-3 border border-stone-300 rounded bg-[#FBF9F5]">
              <span className="font-bold text-stone-500 block">Eligible Social Categories</span>
              <span className="font-semibold text-stone-900">
                {scheme.rules?.allowed_categories?.join(', ') || 'All Communities / Open'}
              </span>
            </div>

            <div className="p-3 border border-stone-300 rounded bg-[#FBF9F5]">
              <span className="font-bold text-stone-500 block">Jurisdiction / Domicile</span>
              <span className="font-semibold text-stone-900">
                {scheme.rules?.required_state || scheme.state}
              </span>
            </div>
          </div>
        </div>

        {/* Required Documents Checklist */}
        {scheme.rules?.required_documents && (
          <div className="mt-6 border-t border-stone-200 pt-6">
            <h3 className="font-serif font-black text-lg text-[#0F1D36] mb-3">
              Required Documents Checklist
            </h3>
            <div className="space-y-2">
              {scheme.rules.required_documents.map((doc, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-xs bg-[#FBF9F5] p-2.5 rounded border border-stone-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                  <span className="font-semibold capitalize text-stone-800">
                    {doc.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Application Process Steps */}
        {scheme.application_process && (
          <div className="mt-6 border-t border-stone-200 pt-6">
            <h3 className="font-serif font-black text-lg text-[#0F1D36] mb-3">
              Official Application Process
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
              {scheme.application_process}
            </p>
          </div>
        )}

        {/* Verified Citation Box */}
        <div className="mt-6 p-4 bg-stone-50 border border-stone-300 rounded text-xs text-stone-600">
          <div className="flex items-center space-x-1.5 font-bold text-stone-800 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Verified Source Citation:</span>
          </div>
          <p>{scheme.source_reference}</p>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 pt-6 border-t border-stone-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onCheckEligibility(scheme)}
              className="px-5 py-2.5 bg-[#0F1D36] text-white text-xs sm:text-sm font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F]"
            >
              Check My Eligibility Deterministically
            </button>
            <button
              onClick={onUploadDocs}
              className="px-4 py-2.5 bg-white text-stone-800 text-xs sm:text-sm font-bold rounded border border-stone-800 shadow-gov hover:bg-stone-100"
            >
              Upload Certificate for OCR
            </button>
          </div>

          <a
            href={scheme.official_url}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-blue-900 text-white text-xs sm:text-sm font-bold rounded shadow-gov hover:bg-blue-800 flex items-center space-x-1"
          >
            <span>Official Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
