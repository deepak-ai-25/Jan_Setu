import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export const OpenDataSection: React.FC = () => {
  const tools = [
    {
      title: "DATA.GOV.IN",
      description: "Open Government Data platform: thousands of public datasets and APIs",
      url: "https://data.gov.in"
    },
    {
      title: "BHASHINI",
      description: "Government of India's language platform: translation and speech for Indian languages",
      url: "https://bhashini.gov.in"
    },
    {
      title: "AI4BHARAT",
      description: "Open models for Indian languages (IndicTrans2, speech recognition)",
      url: "https://ai4bharat.iitm.ac.in"
    },
    {
      title: "MYSCHEME",
      description: "National directory of government schemes and their eligibility rules",
      url: "https://www.myscheme.gov.in"
    }
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-14">
      {/* Category Tag */}
      <div className="flex items-center space-x-2 mb-2">
        <span className="w-8 h-1 bg-[#1E3A8A]"></span>
        <span className="text-xs font-mono font-black tracking-widest text-[#1E3A8A] uppercase">
          OPEN DATA
        </span>
      </div>

      {/* Main Title matching attachment screenshot */}
      <h2 className="font-serif font-black text-3xl sm:text-5xl text-[#0F1D36] tracking-tight uppercase mb-8">
        DATA AND TOOLS YOU CAN USE
      </h2>

      {/* 2x2 Grid matching attachment screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tools.map((tool, idx) => (
          <a
            key={idx}
            href={tool.url}
            target="_blank"
            rel="noreferrer"
            className="group border-2 border-stone-900 bg-[#FBF9F5] p-6 shadow-gov hover:shadow-gov-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <h3 className="font-mono font-black text-xl text-[#0F1D36] tracking-wide uppercase group-hover:underline">
                  {tool.title}
                </h3>
                <ArrowUpRight className="w-5 h-5 text-stone-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <p className="text-sm text-stone-700 mt-3 font-medium leading-relaxed">
                {tool.description}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
