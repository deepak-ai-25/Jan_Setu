import React, { useState, useEffect, useRef } from 'react';
import { Language, CitationItem } from '../types';
import { sendChatMessage } from '../services/api';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Radio
} from 'lucide-react';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onGenerateActionCard: (schemeName: string) => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  language: initialLanguage,
  onGenerateActionCard
}) => {
  const [activeLang, setActiveLang] = useState<Language>(initialLanguage || 'kn');

  // Update active language when parent language changes
  useEffect(() => {
    if (initialLanguage) {
      setActiveLang(initialLanguage);
    }
  }, [initialLanguage]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [citations, setCitations] = useState<CitationItem[]>([]);
  const [suggestedCard, setSuggestedCard] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const recognitionRef = useRef<any>(null);

  const kannadaSamplePrompts = [
    {
      title: "SSP ವಿದ್ಯಾರ್ಥಿವೇತನ",
      query: "ಕರ್ನಾಟಕ SSP ಪೋಸ್ಟ್ ಮೆಟ್ರಿಕ್ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಏನು ಮಾಡಬೇಕು?"
    },
    {
      title: "ಗೃಹ ಲಕ್ಷ್ಮಿ ₹2,000",
      query: "ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಯ ₹2,000 ಪಡೆಯಲು ಯಾರು ಅರ್ಹರು ಮತ್ತು ಅರ್ಜಿ ಹೇಗೆ?"
    },
    {
      title: "ಯುವ ನಿಧಿ ಭತ್ಯೆ",
      query: "ಯುವ ನಿಧಿ ಯೋಜನೆಗೆ ನಿರುದ್ಯೋಗಿ ಪದವೀಧರರು ಹೇಗೆ ಅರ್ಜಿ ಹಾಕಬೇಕು?"
    },
    {
      title: "ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ",
      query: "ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಪಡೆಯಲು ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?"
    },
    {
      title: "ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಪಿಂಚಣಿ",
      query: "ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿ ವಯೋಮಿತಿ ಎಷ್ಟು?"
    }
  ];

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopAudio();
    } else {
      // Prime available speech synthesis voices
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }
  }, [isOpen]);

  const startListening = () => {
    stopAudio();
    setResponse(null);
    setCitations([]);
    setSuggestedCard(null);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser speech recognition is not supported in this browser. You can click any Kannada prompt below to speak.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = activeLang === 'kn' ? 'kn-IN' : activeLang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        setTranscript(text);

        if (event.results[0].isFinal) {
          stopListening();
          executeVoiceQuery(text);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
  };

  const executeVoiceQuery = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    setTranscript(queryText);

    try {
      const res = await sendChatMessage(queryText, activeLang);
      setResponse(res.reply);
      setCitations(res.citations || []);
      setSuggestedCard(res.suggested_action_card || null);
      
      // Automatically speak the response in Kannada / active language!
      playAudio(res.reply, res.language || activeLang);
    } catch (err: any) {
      setResponse(`Error: ${err.message || 'Unable to connect to Seva Agent'}`);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (text: string, lang: Language) => {
    stopAudio();
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // Cleans markdown formatting so whatever result is displayed on screen is cleanly spoken
    const cleanText = text
      .replace(/[#*`_~]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langMap: Record<Language, string> = {
      kn: 'kn-IN',
      en: 'en-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      ta: 'ta-IN',
      ml: 'ml-IN'
    };
    const targetLang = langMap[lang] || 'kn-IN';
    utterance.lang = targetLang;
    utterance.rate = lang === 'kn' ? 0.92 : 0.95;

    // Search specifically for native Kannada / Indian voice
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(targetLang.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().includes(lang)) ||
      voices.find((v) => v.lang.toLowerCase().includes('in'));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  };

  const stopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#FBF9F5] border-2 border-stone-900 rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-gov-lg relative space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded text-stone-500 hover:text-stone-900"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full border border-stone-800 bg-amber-100 text-amber-900 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
            <span>AI Multilingual Voice Assistant (ಕನ್ನಡ / Indic)</span>
          </div>
          <h2 className="font-serif font-black text-2xl text-[#0F1D36]">
            {activeLang === 'kn' ? 'ಜನ ಸೇತು ಧ್ವನಿ ಸಹಾಯಕ' : 'Jan Setu Voice Navigator'}
          </h2>
          <p className="text-xs text-stone-600">
            Powered by Groq LLaMA & Whisper with native Kannada speech synthesis.
          </p>

          {/* Language Selector Pills */}
          <div className="flex justify-center gap-1.5 pt-2">
            <button
              onClick={() => setActiveLang('kn')}
              className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                activeLang === 'kn'
                  ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                  : 'bg-white text-stone-700 border-stone-300'
              }`}
            >
              ಕನ್ನಡ (Kannada)
            </button>
            <button
              onClick={() => setActiveLang('en')}
              className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                activeLang === 'en'
                  ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                  : 'bg-white text-stone-700 border-stone-300'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setActiveLang('hi')}
              className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                activeLang === 'hi'
                  ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                  : 'bg-white text-stone-700 border-stone-300'
              }`}
            >
              हिंदी (Hindi)
            </button>
          </div>
        </div>

        {/* Big Central Microphone Button */}
        <div className="text-center py-4">
          <div className="relative inline-block">
            {isListening && (
              <span className="absolute -inset-3 rounded-full bg-red-400 opacity-75 animate-ping"></span>
            )}
            <button
              onClick={isListening ? stopListening : startListening}
              className={`relative z-10 w-24 h-24 rounded-full border-2 border-stone-900 flex flex-col items-center justify-center transition-all shadow-gov-lg ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-[#0F1D36] text-amber-400 hover:bg-[#182C4F]'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-8 h-8 mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Listening</span>
                </>
              ) : (
                <>
                  <Mic className="w-8 h-8 mb-1 text-white" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Tap to Speak</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs font-medium text-stone-600 mt-3">
            {isListening
              ? activeLang === 'kn' ? 'ಸ್ಪಷ್ಟವಾಗಿ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ... (ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ)' : 'Speak clearly now... (Listening)'
              : activeLang === 'kn' ? 'ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಕನ್ನಡದಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ' : 'Tap microphone and ask your question'}
          </p>
        </div>

        {/* Live Transcript Box */}
        {transcript && (
          <div className="p-3 bg-white border border-stone-800 rounded shadow-gov-sm">
            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block mb-0.5">
              {activeLang === 'kn' ? 'ನೀವು ಕೇಳಿದ ಪ್ರಶ್ನೆ:' : 'Your Voice Query:'}
            </span>
            <p className="text-xs font-semibold text-[#0F1D36]">"{transcript}"</p>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="py-4 text-center space-y-2">
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1.5 rounded-full border border-stone-300">
              <span className="w-2 h-2 rounded-full bg-[#0F1D36] animate-ping"></span>
              <span>
                {activeLang === 'kn'
                  ? 'ಗ್ರೋಕ್ LLaMA ಮತ್ತು ಅಧಿಕೃತ ಡೇಟಾಸೆಟ್ ನಿಂದ ಉತ್ತರ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...'
                  : 'Synthesizing verified grounded response...'}
              </span>
            </div>
          </div>
        )}

        {/* Voice AI Response Display */}
        {response && !loading && (
          <div className="border-2 border-stone-900 rounded-lg bg-white p-5 shadow-gov space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <span className="text-xs font-bold text-emerald-800 flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  {activeLang === 'kn' ? 'ಜನ ಸೇತು ಅಧಿಕೃತ ಧ್ವನಿ ಉತ್ತರ:' : 'Grounded Voice Answer:'}
                </span>
              </span>

              {/* Audio Playback Controls */}
              <button
                onClick={isPlayingAudio ? stopAudio : () => playAudio(response, activeLang)}
                className={`px-2.5 py-1 text-xs font-bold rounded border flex items-center space-x-1 shadow-gov-sm ${
                  isPlayingAudio
                    ? 'bg-red-100 text-red-900 border-red-300'
                    : 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100'
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-red-700" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-blue-800" />
                    <span>Listen Aloud</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-stone-900 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
              {response}
            </div>

            {/* Citations */}
            {citations.length > 0 && (
              <div className="pt-2 border-t border-stone-200 space-y-1 text-[11px]">
                <span className="font-bold text-stone-600 block">Verified Official Source:</span>
                {citations.map((c, i) => (
                  <div key={i} className="flex items-center justify-between bg-[#FBF9F5] p-1.5 rounded border border-stone-300">
                    <span className="truncate max-w-[280px] font-semibold text-[#0F1D36]">{c.source_name}</span>
                    <a
                      href={c.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-800 hover:underline flex items-center font-bold"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* Action Card Button */}
            {suggestedCard && (
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    onClose();
                    onGenerateActionCard(suggestedCard.service_name);
                  }}
                  className="px-3.5 py-1.5 bg-[#0F1D36] text-white text-xs font-bold rounded shadow-gov-sm hover:bg-[#182C4F] flex items-center space-x-1"
                >
                  <span>Create Seva Action Card</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 1-Click Kannada Voice Prompts */}
        <div className="border-t border-stone-300 pt-3 space-y-2">
          <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
            {activeLang === 'kn' ? 'ತ್ವರಿತ ಪರೀಕ್ಷಾರ್ಥ ಕನ್ನಡ ಧ್ವನಿ ಪ್ರಶ್ನೆಗಳು:' : 'Quick Kannada Test Prompts:'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {kannadaSamplePrompts.map((item, idx) => (
              <button
                key={idx}
                onClick={() => executeVoiceQuery(item.query)}
                className="p-2 bg-white border border-stone-300 hover:border-stone-900 rounded text-left transition-colors text-xs shadow-gov-sm"
              >
                <div className="font-bold text-[#0F1D36] flex items-center justify-between">
                  <span>{item.title}</span>
                  <Volume2 className="w-3 h-3 text-stone-400" />
                </div>
                <div className="text-[11px] text-stone-500 truncate mt-0.5">{item.query}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
