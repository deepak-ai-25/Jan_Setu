import React, { useState, useEffect } from 'react';
import { SevaActionCard, Language } from '../types';
import { listActionCards, deleteActionCard } from '../services/api';
import {
  FileCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Trash2,
  Printer,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Layers
} from 'lucide-react';

interface SavedActionCardsViewProps {
  language: Language;
  onNavigateToUpload: () => void;
}

export const SavedActionCardsView: React.FC<SavedActionCardsViewProps> = ({
  language,
  onNavigateToUpload
}) => {
  const [cards, setCards] = useState<SevaActionCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    setLoading(true);
    try {
      const data = await listActionCards();
      setCards(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (cardId: number) => {
    if (!window.confirm("Remove this Seva Action Card from your saved dashboard?")) return;
    try {
      await deleteActionCard(cardId);
      loadCards();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handlePrint = (cardId: number) => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-emerald-50 text-xs font-bold text-emerald-900 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Core Differentiating Feature</span>
        </div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          Saved Seva Action Cards
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Structured roadmaps tracking your application readiness, verified documents, and direct government portal links.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-stone-500 text-xs">Loading saved Action Cards...</div>
      ) : cards.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-stone-300 rounded-lg p-8">
          <FileCheck className="w-10 h-10 text-stone-400 mx-auto mb-2" />
          <h3 className="font-serif font-bold text-base text-stone-800">No Action Cards Generated Yet</h3>
          <p className="text-xs text-stone-500 mt-1">
            Check your eligibility or ask the AI Seva Agent for help with any scheme to generate your personalized action card.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {cards.map((card) => (
            <div
              key={card.id}
              className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg space-y-5"
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-stone-500 font-bold">
                      ACTION CARD #{card.id}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                        card.eligibility_status === 'Potentially Eligible'
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                          : card.eligibility_status === 'Not Eligible'
                          ? 'bg-red-50 text-red-900 border-red-300'
                          : 'bg-amber-50 text-amber-900 border-amber-300'
                      }`}
                    >
                      {card.eligibility_status}
                    </span>
                  </div>
                  <h2 className="font-serif font-black text-xl text-[#0F1D36] mt-0.5">
                    {card.service_name}
                  </h2>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePrint(card.id)}
                    className="p-1.5 rounded border border-stone-800 text-stone-700 hover:bg-stone-100"
                    title="Print Action Card"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(card.id)}
                    className="p-1.5 rounded border border-stone-300 text-stone-500 hover:text-red-700 hover:border-red-300"
                    title="Delete Card"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-stone-700 mb-1.5">
                  <span>Application Readiness Checklist:</span>
                  <span className="font-mono text-emerald-800">{card.progress_percent}% Ready</span>
                </div>
                <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden border border-stone-400">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${card.progress_percent}%` }}
                  ></div>
                </div>
              </div>

              {/* Documents Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Available in Seva Passport */}
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded">
                  <span className="font-bold text-emerald-950 uppercase tracking-wider text-[11px] block mb-2">
                    ✓ Ready in Seva Passport ({card.available_docs.length}):
                  </span>
                  {card.available_docs.length > 0 ? (
                    <ul className="space-y-1">
                      {card.available_docs.map((d, i) => (
                        <li key={i} className="flex items-center space-x-1.5 text-stone-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span className="capitalize">{d.replace(/_/g, ' ')}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-stone-500 italic">No documents uploaded yet.</span>
                  )}
                </div>

                {/* Missing Documents */}
                <div className="p-3.5 bg-red-50/70 border border-red-200 rounded flex flex-col justify-between">
                  <div>
                    <span className="font-bold text-red-950 uppercase tracking-wider text-[11px] block mb-2">
                      ✗ Missing Documents ({card.missing_docs.length}):
                    </span>
                    {card.missing_docs.length > 0 ? (
                      <ul className="space-y-1">
                        {card.missing_docs.map((d, i) => (
                          <li key={i} className="flex items-center space-x-1.5 text-red-900 font-medium">
                            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                            <span className="capitalize">{d.replace(/_/g, ' ')}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-emerald-800 font-semibold">
                        All mandatory documents are present in your Seva Passport!
                      </span>
                    )}
                  </div>

                  {card.missing_docs.length > 0 && (
                    <button
                      onClick={onNavigateToUpload}
                      className="mt-3 px-3 py-1.5 bg-red-800 text-white font-bold rounded text-[11px] hover:bg-red-900 w-fit"
                    >
                      Upload Missing Documents →
                    </button>
                  )}
                </div>
              </div>

              {/* Next Actionable Steps */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-2">
                  Step-by-Step Guided Instructions:
                </h4>
                <div className="space-y-1.5 text-xs text-stone-800">
                  {card.next_steps.map((step, idx) => (
                    <div key={idx} className="p-2.5 rounded bg-[#FBF9F5] border border-stone-300">
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              {/* Citations & Official Link Action */}
              <div className="border-t border-stone-200 pt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-stone-500">
                  <span>Saved to Citizen Dashboard</span>
                </div>

                <a
                  href={card.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F] flex items-center space-x-1.5"
                >
                  <span>Proceed to Official Government Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
