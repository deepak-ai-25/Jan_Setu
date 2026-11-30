import React, { useState, useEffect } from 'react';
import { Scheme, Language } from '../types';
import { listSchemes, getCategories } from '../services/api';
import {
  Search,
  Filter,
  ExternalLink,
  CheckCircle,
  FileText,
  ArrowRight,
  ShieldAlert,
  GraduationCap,
  Users,
  AlertCircle,
  CreditCard,
  MapPin,
  FileCheck
} from 'lucide-react';

interface ServiceDirectoryViewProps {
  language: Language;
  onSelectScheme: (scheme: Scheme) => void;
  onCheckEligibility: (scheme: Scheme) => void;
}

export const ServiceDirectoryView: React.FC<ServiceDirectoryViewProps> = ({
  language,
  onSelectScheme,
  onCheckEligibility
}) => {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const categoryIcons: Record<string, any> = {
    Scholarships: GraduationCap,
    Pensions: Users,
    Grievances: AlertCircle,
    'Ration Card': CreditCard,
    'Land Records': MapPin,
    Certificates: FileCheck
  };

  useEffect(() => {
    loadSchemes();
  }, [selectedCategory]);

  const loadSchemes = async () => {
    setLoading(true);
    try {
      const data = await listSchemes(selectedCategory === 'All' ? undefined : selectedCategory, searchQuery || undefined);
      setSchemes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadSchemes();
  };

  const categories = ['All', 'Scholarships', 'Pensions', 'Grievances', 'Ration Card', 'Land Records', 'Certificates'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
              Government Public Service Directory
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Verified catalog of central and Karnataka state citizen entitlement schemes.
            </p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scheme name or department..."
                className="pl-9 pr-3 py-2 text-xs sm:text-sm border border-stone-800 rounded bg-white w-64 focus:outline-none shadow-gov-sm"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-900 shadow-gov-sm hover:bg-[#182C4F]"
            >
              Search
            </button>
          </form>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded border transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="py-16 text-center text-stone-500 text-sm">
          Loading verified public service records...
        </div>
      ) : schemes.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-stone-400 rounded-lg p-8">
          <p className="text-stone-700 font-semibold text-base">No government schemes matched your filter.</p>
          <p className="text-stone-500 text-xs mt-1">Try searching for keywords like 'Scholarship', 'Pension', or 'Ration'.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {schemes.map((scheme) => {
            const Icon = categoryIcons[scheme.category] || FileCheck;
            return (
              <div
                key={scheme.id}
                className="border border-stone-900 rounded-lg bg-white p-5 shadow-gov hover:shadow-gov-lg transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Category & Verified Badge */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded bg-stone-100 border border-stone-300 text-[#0F1D36]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                        {scheme.category}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">
                      Verified: {scheme.last_verified_date}
                    </span>
                  </div>

                  {/* Scheme Name */}
                  <h3
                    onClick={() => onSelectScheme(scheme)}
                    className="font-serif font-black text-lg text-[#0F1D36] hover:underline cursor-pointer"
                  >
                    {language === 'kn' && scheme.scheme_name_kn ? scheme.scheme_name_kn : scheme.scheme_name}
                  </h3>
                  <div className="text-xs text-stone-500 font-medium mt-0.5">
                    {scheme.department} • <span className="font-semibold text-stone-700">{scheme.state}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-700 mt-2.5 line-clamp-3 leading-relaxed">
                    {language === 'kn' && scheme.description_kn ? scheme.description_kn : scheme.description}
                  </p>

                  {/* Benefit Callout */}
                  {scheme.benefit_details && (
                    <div className="mt-3 p-2 bg-[#F4F0E8] rounded border border-stone-300 text-xs text-stone-900">
                      <strong>Entitlement:</strong> {scheme.benefit_details}
                    </div>
                  )}

                  {/* Required Documents Pill List */}
                  {scheme.rules?.required_documents && (
                    <div className="mt-3">
                      <span className="text-[11px] font-bold text-stone-500 block mb-1">Required Documents:</span>
                      <div className="flex flex-wrap gap-1">
                        {scheme.rules.required_documents.map((doc, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 bg-stone-100 text-stone-700 rounded border border-stone-300 font-mono"
                          >
                            {doc.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="mt-5 pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => onCheckEligibility(scheme)}
                    className="px-3 py-1.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-950 shadow-gov-sm hover:bg-[#182C4F] flex items-center space-x-1"
                  >
                    <span>Check Eligibility</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onSelectScheme(scheme)}
                      className="px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:text-stone-950 underline"
                    >
                      Read Guide
                    </button>
                    <a
                      href={scheme.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 text-xs font-bold text-blue-900 border border-blue-300 bg-blue-50/70 hover:bg-blue-100 rounded flex items-center space-x-1"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
