import React from 'react';
import { X, ShieldCheck, Cpu, Lock, CheckCircle2, BookOpen, Layers } from 'lucide-react';

interface BriefModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BriefModal: React.FC<BriefModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-[#FBF9F5] border-2 border-stone-900 rounded-lg max-w-2xl w-full p-6 sm:p-8 shadow-gov-lg relative max-h-[85vh] overflow-y-auto space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded text-stone-500 hover:text-stone-950"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="border-b border-stone-800 pb-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
            Platform Architecture & Governance Charter
          </span>
          <h2 className="font-serif font-black text-2xl text-[#0F1D36] mt-2">
            JAN SETU – Simplifying Public Systems
          </h2>
          <p className="font-serif italic text-sm text-stone-600 mt-0.5">
            "One conversation. Every service. Guided completion."
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-4 text-xs text-stone-800 leading-relaxed">
          {/* 1. Core Mandate */}
          <div className="p-4 bg-white border border-stone-800 rounded shadow-gov-sm space-y-1.5">
            <h4 className="font-serif font-bold text-sm text-[#0F1D36] flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4 text-blue-900" />
              <span>1. Executive Summary & Citizen Mandate</span>
            </h4>
            <p>
              Citizens face systemic barriers when accessing government entitlements due to fragmented departmental portals, opaque eligibility criteria, and reliance on intermediaries. Jan Setu unifies Karnataka and Central public services into a single AI-assisted navigator that guides a citizen from an initial question to a verified application.
            </p>
          </div>

          {/* 2. Deterministic Rules vs LLM Guesswork */}
          <div className="p-4 bg-white border border-stone-800 rounded shadow-gov-sm space-y-1.5">
            <h4 className="font-serif font-bold text-sm text-[#0F1D36] flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-purple-900" />
              <span>2. Deterministic Rules Engine (Zero Hallucination)</span>
            </h4>
            <p>
              Unlike generic chatbots that guess eligibility, Jan Setu utilizes a <strong>deterministic Python rules engine</strong>. Scheme requirements—such as Karnataka SSP income thresholds (₹2,50,000 for SC/ST; ₹1,00,000 for OBC), Sandhya Suraksha age limit (65 years) and PM-KISAN land ownership—are mathematically evaluated against structured citizen profiles.
            </p>
          </div>

          {/* 3. Strict RAG Grounding */}
          <div className="p-4 bg-white border border-stone-800 rounded shadow-gov-sm space-y-1.5">
            <h4 className="font-serif font-bold text-sm text-[#0F1D36] flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-800" />
              <span>3. Strict Multilingual Evidence Grounding</span>
            </h4>
            <p>
              The AI Seva Agent retrieves information using multilingual indexing across English, Kannada, and Hindi. If a query cannot be verified against official departmental gazettes, the agent explicitly refuses to fabricate rules and redirects the citizen to verified state helplines.
            </p>
          </div>

          {/* 4. Jan Setu Seva Passport & Data Protection */}
          <div className="p-4 bg-white border border-stone-800 rounded shadow-gov-sm space-y-1.5">
            <h4 className="font-serif font-bold text-sm text-[#0F1D36] flex items-center space-x-1.5">
              <Lock className="w-4 h-4 text-amber-800" />
              <span>4. Jan Setu Seva Passport & Privacy Protection</span>
            </h4>
            <p>
              The Seva Passport is a private, voluntary assistance profile. <strong>It is NOT an official government ID card.</strong> Raw Aadhaar numbers are never stored; OCR extraction applies automatic PII masking (e.g. XXXX-XXXX-1234). Citizens retain full rights to view, revoke consent, or permanently delete their uploaded documents.
            </p>
          </div>

          {/* 5. Seva Action Card */}
          <div className="p-4 bg-white border border-stone-800 rounded shadow-gov-sm space-y-1.5">
            <h4 className="font-serif font-bold text-sm text-[#0F1D36] flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-indigo-900" />
              <span>5. Seva Action Card – The Guided Roadmap</span>
            </h4>
            <p>
              Every service exploration generates an interactive Action Card detailing readiness percentage, verified documents in Seva Passport, missing certificates, actionable next steps, and official portal links (SSP, Seva Sindhu, Ahara, PM-KISAN).
            </p>
          </div>
        </div>

        <div className="border-t border-stone-300 pt-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F]"
          >
            I Understand & Accept Charter
          </button>
        </div>
      </div>
    </div>
  );
};
