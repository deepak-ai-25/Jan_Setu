import React, { useState } from 'react';
import { Language } from '../types';
import { translations } from '../i18n/translations';
import { OpenDataSection } from './OpenDataSection';
import {
  Search,
  Mic,
  MessageSquare,
  ArrowRight,
  GraduationCap,
  Users,
  AlertCircle,
  CreditCard,
  MapPin,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Sparkles,
  PhoneCall
} from 'lucide-react';

interface LandingViewProps {
  language: Language;
  onSearchSubmit: (query: string, mode?: string) => void;
  onNavigateToServices: (category?: string) => void;
  onOpenBrief: () => void;
  onStartVoice: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  language,
  onSearchSubmit,
  onNavigateToServices,
  onOpenBrief,
  onStartVoice
}) => {
  const [query, setQuery] = useState('');
  const [smsMode, setSmsMode] = useState(false);
  const t = translations[language] || translations.en;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query.trim(), smsMode ? 'sms_simulation' : 'standard');
  };

  const sampleQueries = [
    {
      label: language === 'kn' ? 'SSP ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಹತೆ' : language === 'hi' ? 'एसएसपी छात्रवृत्ति पात्रता' : 'SSP Post-Matric Scholarship Eligibility',
      text: language === 'kn' ? 'ಕರ್ನಾಟಕ SSP ಪೋಸ್ಟ್ ಮೆಟ್ರಿಕ್ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಆದಾಯ ಮಿತಿ ಎಷ್ಟು?' : 'What is the income ceiling and eligibility for Karnataka SSP Post-Matric Scholarship?'
    },
    {
      label: language === 'kn' ? 'ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಪಿಂಚಣಿ' : language === 'hi' ? 'संध्या सुरक्षा पेंशन' : 'Sandhya Suraksha Pension',
      text: language === 'kn' ? 'ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿಗೆ ಯಾರು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು?' : 'Who is eligible to apply for Sandhya Suraksha Pension Scheme in Karnataka?'
    },
    {
      label: language === 'kn' ? 'BPL ಪಡಿತರ ಚೀಟಿ ನಿಯಮ' : language === 'hi' ? 'बीपीएल राशन कार्ड नियम' : 'BPL Ration Card Rules',
      text: language === 'kn' ? 'ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಪಡೆಯಲು ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?' : 'What documents are required to apply for Karnataka Ahara BPL Ration Card?'
    },
    {
      label: language === 'kn' ? 'ರೇಷನ್ ಅಂಗಡಿ ದೂರು' : language === 'hi' ? 'राशन दुकान शिकायत' : 'Fair Price Shop Grievance',
      text: language === 'kn' ? 'ರೇಷನ್ ಅಂಗಡಿ ಮಾಲೀಕರು ಅಕ್ಕಿ ನೀಡುತ್ತಿಲ್ಲ, ದೂರು ನೀಡುವುದು ಹೇಗೆ?' : 'The fair price ration dealer is refusing to distribute rice quota, how do I file a complaint?'
    }
  ];

  const categories = [
    {
      id: 'Scholarships',
      title: t.cat_scholarships,
      subtitle: t.cat_scholarships_sub,
      icon: GraduationCap,
      color: 'bg-blue-50 text-[#0F1D36]',
      official: 'ssp.postmatric.karnataka.gov.in'
    },
    {
      id: 'Pensions',
      title: t.cat_pensions,
      subtitle: t.cat_pensions_sub,
      icon: Users,
      color: 'bg-amber-50 text-amber-900',
      official: 'dssp.karnataka.gov.in'
    },
    {
      id: 'Grievances',
      title: t.cat_grievances,
      subtitle: t.cat_grievances_sub,
      icon: AlertCircle,
      color: 'bg-red-50 text-red-900',
      official: 'janaspandana.karnataka.gov.in'
    },
    {
      id: 'Ration Card',
      title: t.cat_ration,
      subtitle: t.cat_ration_sub,
      icon: CreditCard,
      color: 'bg-emerald-50 text-emerald-900',
      official: 'ahara.kar.nic.in'
    },
    {
      id: 'Land Records',
      title: t.cat_land,
      subtitle: t.cat_land_sub,
      icon: MapPin,
      color: 'bg-stone-100 text-stone-900',
      official: 'bhoomi.karnataka.gov.in'
    },
    {
      id: 'Certificates',
      title: t.cat_certificates,
      subtitle: t.cat_certificates_sub,
      icon: FileCheck,
      color: 'bg-purple-50 text-purple-900',
      official: 'nadakacheri.karnataka.gov.in'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-stone-900">
      {/* Editorial Header Announcement */}
      <section className="border-b border-stone-800/80 bg-[#F4F0E8] py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-stone-700">
          <div className="flex items-center space-x-2">
            <span className="font-bold uppercase tracking-wider text-[#0F1D36]">Official Release</span>
            <span>•</span>
            <span>Grounding Rule: Only verified gazettes & departmental circulars. No hallucinated rules.</span>
          </div>
          <div className="flex items-center space-x-3 mt-1 sm:mt-0 font-medium">
            <span>Seva Passport: <strong>Active & Consent-Governed</strong></span>
            <span>•</span>
            <button onClick={onOpenBrief} className="text-[#0F1D36] underline hover:text-stone-950 font-bold">
              Read Governance Model
            </button>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 pt-10 pb-16 text-center">
        {/* Logo Image */}
        <img
          src="/logo.png"
          alt="JAN SETU"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-2xl border-2 border-stone-900 shadow-gov mx-auto mb-4 bg-[#0F1D36] hover:scale-105 transition-transform"
        />

        {/* Emblem & Tagline Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-stone-800 bg-white text-xs font-semibold text-[#0F1D36] mb-4 shadow-gov-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>{t.hero_badge}</span>
        </div>

        {/* Brand Headline */}
        <h1 className="font-serif font-black text-4xl sm:text-5xl md:text-6xl text-[#0F1D36] tracking-tight leading-tight">
          JAN SETU
        </h1>
        <p className="font-serif italic text-lg sm:text-xl text-stone-700 mt-2">
          "One conversation. Every service. Guided completion."
        </p>
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 mt-3 font-medium">
          {t.hero_headline}
        </p>

        {/* Central Search/Chat Interface Box */}
        <div className="mt-8 max-w-3xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className={`border-2 border-stone-900 rounded-lg bg-white shadow-gov-lg p-2 transition-all ${
              smsMode ? 'ring-2 ring-amber-500 bg-amber-50/30' : ''
            }`}
          >
            <div className="flex items-center">
              <Search className="w-5 h-5 text-stone-500 ml-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.hero_search_placeholder}
                className="w-full px-3 py-3 text-stone-900 text-sm sm:text-base focus:outline-none placeholder-stone-400 bg-transparent font-medium"
              />
              <div className="flex items-center pr-1">
                {/* Mic Symbol in place of Ask Seva Agent */}
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#0F1D36] text-amber-400 hover:text-white rounded-lg border border-stone-950 hover:bg-[#182C4F] transition-all flex items-center space-x-1.5 shadow-gov-sm group"
                  title="Ask in Chat"
                >
                  <Mic className="w-5 h-5 group-hover:scale-110 transition-transform text-amber-400" />
                  <span className="text-xs font-bold text-white hidden sm:inline">Ask</span>
                </button>
              </div>
            </div>

            {/* Interaction Options Bar */}
            <div className="flex flex-wrap items-center justify-between border-t border-stone-200 mt-2 pt-2 px-2 text-xs text-stone-600">
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setSmsMode(!smsMode)}
                  className={`flex items-center space-x-1 font-semibold transition-colors ${
                    smsMode ? 'text-amber-800 font-bold' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{t.hero_sms_btn} {smsMode ? '(Active)' : ''}</span>
                </button>
                <span className="text-stone-300">|</span>
                <span className="text-stone-500 hidden sm:inline">
                  Supports English, ಕನ್ನಡ, and हिंदी with Indic STT/TTS
                </span>
              </div>
              <span className="text-[11px] font-semibold text-stone-400">
                Grounded on Official Dept Portals
              </span>
            </div>
          </form>

          {/* Quick Sample Queries */}
          <div className="mt-4 text-left">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1.5">
              {t.hero_sample_heading}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sampleQueries.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => onSearchSubmit(item.text, smsMode ? 'sms_simulation' : 'standard')}
                  className="px-2.5 py-1 text-xs font-medium border border-stone-400 bg-white hover:bg-stone-100 rounded text-stone-800 transition-colors shadow-gov-sm"
                >
                  {item.label} →
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons: View Services & Read the Brief */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
          <button
            onClick={() => onNavigateToServices()}
            className="px-6 py-3 bg-[#0F1D36] text-white text-sm font-bold rounded border border-stone-900 shadow-gov hover:bg-[#182C4F] transition-all flex items-center space-x-2"
          >
            <span>{t.hero_view_services}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenBrief}
            className="px-6 py-3 bg-[#F4F0E8] text-stone-900 text-sm font-bold rounded border border-stone-800 shadow-gov hover:bg-stone-200 transition-all flex items-center space-x-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t.hero_read_brief}</span>
          </button>
        </div>
      </section>

      {/* Dotted Divider */}
      <div className="max-w-6xl mx-auto border-t border-dashed border-stone-400 my-4"></div>

      {/* 5. Service Categories Grid */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
            {t.categories_title}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Browse verified public services with statutory criteria, required checklists, and direct portal links.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => onNavigateToServices(cat.id)}
                className="border border-stone-900 rounded-lg p-5 bg-white shadow-gov hover:shadow-gov-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded border border-stone-800 ${cat.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 bg-stone-100 px-2 py-0.5 rounded border border-stone-300">
                      Domain
                    </span>
                  </div>
                  <h3 className="font-bold text-base sm:text-lg text-[#0F1D36] group-hover:underline">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span className="truncate max-w-[170px] font-mono text-[11px]">
                    {cat.official}
                  </span>
                  <span className="text-[#0F1D36] flex items-center font-bold">
                    Explore <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dotted Connector Line Step-by-Step Workflow */}
      <section className="bg-[#F4F0E8] border-y border-stone-800/80 py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded border border-amber-300">
              Guided Completion Architecture
            </span>
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36] mt-2">
              {t.workflow_title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              From informal voice/text question to official government submission.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            {/* Step 1 */}
            <div className="border border-stone-900 rounded bg-white p-4 shadow-gov">
              <div className="w-7 h-7 rounded-full bg-[#0F1D36] text-white flex items-center justify-center font-bold text-xs mb-3">
                1
              </div>
              <h4 className="font-bold text-sm text-[#0F1D36]">{t.workflow_step1}</h4>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                {t.workflow_step1_desc}
              </p>
            </div>

            {/* Step 2 */}
            <div className="border border-stone-900 rounded bg-white p-4 shadow-gov">
              <div className="w-7 h-7 rounded-full bg-[#0F1D36] text-white flex items-center justify-center font-bold text-xs mb-3">
                2
              </div>
              <h4 className="font-bold text-sm text-[#0F1D36]">{t.workflow_step2}</h4>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                {t.workflow_step2_desc}
              </p>
            </div>

            {/* Step 3 */}
            <div className="border border-stone-900 rounded bg-white p-4 shadow-gov">
              <div className="w-7 h-7 rounded-full bg-[#0F1D36] text-white flex items-center justify-center font-bold text-xs mb-3">
                3
              </div>
              <h4 className="font-bold text-sm text-[#0F1D36]">{t.workflow_step3}</h4>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                {t.workflow_step3_desc}
              </p>
            </div>

            {/* Step 4 */}
            <div className="border border-stone-900 rounded bg-white p-4 shadow-gov">
              <div className="w-7 h-7 rounded-full bg-[#0F1D36] text-white flex items-center justify-center font-bold text-xs mb-3">
                4
              </div>
              <h4 className="font-bold text-sm text-[#0F1D36]">{t.workflow_step4}</h4>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                {t.workflow_step4_desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Free Official Government Open Data Section (DATA.GOV.IN, BHASHINI, AI4BHARAT, MYSCHEME) */}
      <OpenDataSection />

      {/* Footer */}
      <footer className="border-t border-stone-800 bg-[#0F1D36] text-stone-300 py-8 px-4 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <div className="font-serif font-black text-white text-base">
              JAN SETU – ಜನ ಸೇತು – जन सेतु
            </div>
            <p className="text-stone-400 mt-0.5">
              Simplifying Public Systems • Digital Public Infrastructure Prototype
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-stone-400">
            <span>Karnataka Sakala Act</span>
            <span>•</span>
            <span>Nadakacheri AJKS</span>
            <span>•</span>
            <span>Seva Sindhu</span>
            <span>•</span>
            <span>CPGRAMS Integration</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
