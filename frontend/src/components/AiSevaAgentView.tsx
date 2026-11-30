import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  PhoneCall,
  RotateCcw,
  BookOpen,
  Bot,
  User as UserIcon,
  Square,
  Plus
} from 'lucide-react';
import { Language, ChatMessage } from '../types';
import { sendChatMessage } from '../services/api';

interface AiSevaAgentViewProps {
  language: Language;
  initialQuery?: string;
  initialMode?: string;
  onGenerateActionCard: (schemeSlugOrId: string | number) => void;
  onOpenBrief: () => void;
}

// Cleans markdown formatting for smooth speech synthesis: ensures what is shown on screen is spoken cleanly
function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/[#*`_~]/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\n+/g, ' ')
    .trim();
}

function renderFormattedContent(content: string, isAssistant: boolean) {
  if (!isAssistant) {
    return <div className="text-sm whitespace-pre-wrap leading-relaxed">{content}</div>;
  }

  const urlRegex = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>)"]+)/g;
  const parts = content.split(urlRegex);

  return (
    <div className="text-sm whitespace-pre-wrap leading-relaxed">
      {parts.map((part, i) => {
        if (!part) return null;
        const mdMatch = part.match(/^\[(.*?)\]\((https?:\/\/.*?)\)$/);
        if (mdMatch) {
          const [, label, url] = mdMatch;
          return (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:text-blue-900 font-bold underline inline-flex items-center gap-0.5 break-all"
            >
              <span>{label}</span>
              <ExternalLink className="w-3 h-3 inline shrink-0" />
            </a>
          );
        }
        if (part.startsWith('http://') || part.startsWith('https://')) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:text-blue-900 font-bold underline inline-flex items-center gap-0.5 break-all"
            >
              <span>{part}</span>
              <ExternalLink className="w-3 h-3 inline shrink-0" />
            </a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

export const AiSevaAgentView: React.FC<AiSevaAgentViewProps> = ({
  language,
  initialQuery,
  initialMode = 'standard',
  onGenerateActionCard,
  onOpenBrief
}) => {
  // Auto-speak responses immediately after user query
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [smsMode, setSmsMode] = useState(initialMode === 'sms_simulation');
  const [isListening, setIsListening] = useState(false);

  // Speech playback tracking
  const [speakingMsgId, setSpeakingMsgId] = useState<string | number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const availableVoicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Pre-load available browser voices (especially for Kannada kn-IN)
  useEffect(() => {
    const updateVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        availableVoicesRef.current = window.speechSynthesis.getVoices();
      }
    };

    updateVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Initialize welcome message
  useEffect(() => {
    const welcomeTexts: Record<Language, string> = {
      kn: "ನಮಸ್ಕಾರ! ನಾನು ಜನ ಸೇತು ಸೇವಾ ಸಹಾಯಕ. ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ವಿದ್ಯಾರ್ಥಿವೇತನ, ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಪಿಂಚಣಿ, ಗೃಹ ಲಕ್ಷ್ಮಿ, ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಅಥವಾ ಇತರ ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳ ಬಗ್ಗೆ ನೀವು ಪಠ್ಯ ಅಥವಾ ಧ್ವನಿ ಮೂಲಕ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು.",
      en: "Namaskara! I am your Jan Setu Seva Agent. You can ask any question about Karnataka scholarships, pensions, Gruha Lakshmi, ration cards, or public services via text or voice.",
      hi: "नमस्ते! मैं आपका जन सेतु सेवा सहायक हूँ। आप कर्नाटक छात्रवृत्ति, पेंशन, गृह लक्ष्मी, राशन कार्ड या अन्य सरकारी सेवाओं के बारे में टेक्स्ट या आवाज़ के माध्यम से पूछ सकते हैं।",
      te: "నమస్కారం! నేను మీ జన సేతు సేవా సహాయకుడిని. స్కాలర్‌షిప్‌లు, పింఛన్లు, రేషన్ కార్డులపై ఏవైనా ప్రశ్నలను అడగవచ్చు.",
      ta: "வணக்கம்! நான் உங்கள் ஜன் சேது சேவா உதவியாளர். அரசு திட்டங்கள், உதவித்தொகை, ரேஷன் அட்டை குறித்த தகவல்களைக் கேட்கலாம்.",
      ml: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ ജൻ സേതു സേവാ സഹായിയാണ്. സ്കോളർഷിപ്പ്, പെൻഷൻ, റേഷൻ കാർഡ് എന്നിവയെക്കുറിച്ചുള്ള ചോദ്യങ്ങൾ ചോദിക്കാം."
    };

    const initMsg: ChatMessage = {
      id: 'welcome',
      role: 'assistant',
      content: welcomeTexts[language] || welcomeTexts.en,
      language: language,
      created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([initMsg]);

    if (initialQuery) {
      handleSend(initialQuery);
    }
  }, [language]);

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Web Speech Recognition Configuration
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      const langMap: Record<Language, string> = {
        kn: 'kn-IN',
        en: 'en-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        ta: 'ta-IN',
        ml: 'ml-IN'
      };
      recognition.lang = langMap[language] || 'kn-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        setInputText(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        stopSpeaking();
        const langMap: Record<Language, string> = {
        kn: 'kn-IN',
        en: 'en-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        ta: 'ta-IN',
        ml: 'ml-IN'
      };
        recognitionRef.current.lang = langMap[language] || 'kn-IN';
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech recognition start failed:", err);
        setIsListening(false);
      }
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  // Speaks whatever result is shown on screen - exact match, in Kannada when kn is selected
  const speakResponse = (text: string, msgId: string | number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    stopSpeaking();
    const cleanText = cleanTextForSpeech(text);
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
    const targetLang = langMap[language] || 'kn-IN';
    utterance.lang = targetLang;
    utterance.rate = language === 'kn' ? 0.92 : 0.95;

    // Search specifically for native Kannada / Indian voice
    const voices = availableVoicesRef.current.length > 0
      ? availableVoicesRef.current
      : window.speechSynthesis.getVoices();

    const matchedVoice =
      voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(targetLang.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().includes(language)) ||
      voices.find((v) => v.lang.toLowerCase().includes('in'));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => setSpeakingMsgId(msgId);
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeakClick = (text: string, msgId: string | number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert("Text-to-speech is not supported by your browser.");
      return;
    }

    if (speakingMsgId === msgId) {
      stopSpeaking();
      return;
    }
    speakResponse(text, msgId);
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    stopSpeaking();

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      language: language,
      created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await sendChatMessage(
        text,
        language,
        undefined,
        smsMode ? 'sms_simulation' : 'standard'
      );

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.reply,
        language: response.language || language,
        citations: response.citations,
        suggested_action_card: response.suggested_action_card,
        created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Auto-speak response immediately if autoSpeak is enabled
      if (autoSpeak) {
        setTimeout(() => {
          speakResponse(assistantMsg.content, assistantMsg.id || '');
        }, 150);
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: language === 'kn'
          ? "ಕ್ಷಮಿಸಿ, ಜನ ಸೇತು ಸರ್ವರ್‌ನೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಸರ್ವರ್ ಚಾಲನೆಯಲ್ಲಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ."
          : `Error connecting to Seva Agent: ${err.message || 'Server unavailable'}. Please verify backend is running.`,
        language: language,
        created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const startNewConversation = () => {
    stopSpeaking();
    setMessages([]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Editorial Page Header */}
      <div className="border border-stone-900 rounded-lg bg-white p-4 mb-4 shadow-gov flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h1 className="font-serif font-black text-xl text-[#0F1D36]">
              AI Seva Agent – {language === 'kn' ? 'ಸಾರ್ವಜನಿಕ ಸೇವಾ ಸಹಾಯಕ' : 'Public Service Navigator'}
            </h1>
          </div>
          <p className="text-xs text-stone-600 mt-0.5">
            {language === 'kn'
              ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ನಿಯಮಗಳು, ಅರ್ಹತಾ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಮಾರ್ಗದರ್ಶನ.'
              : 'Grounded public service navigation with Indic voice interaction.'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* SMS Mode Toggle */}
          <button
            onClick={() => setSmsMode(!smsMode)}
            className={`px-3 py-1.5 text-xs font-bold rounded border transition-colors flex items-center space-x-1 ${
              smsMode
                ? 'bg-amber-600 text-white border-amber-800'
                : 'bg-[#F4F0E8] text-stone-800 border-stone-800 hover:bg-stone-200'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>SMS View {smsMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={onOpenBrief}
            className="p-1.5 rounded border border-stone-800 text-stone-700 hover:bg-stone-100"
            title="Read Grounding & Privacy Brief"
          >
            <BookOpen className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div
        className={`border-2 border-stone-900 rounded-lg shadow-gov-lg flex flex-col h-[640px] overflow-hidden ${
          smsMode ? 'bg-[#1C1917] text-amber-300 font-mono text-xs' : 'bg-white'
        }`}
      >
        {/* Message History & Chat Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isSpeakingThis = speakingMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg p-4 border ${
                      smsMode
                        ? isUser
                          ? 'border-amber-400 bg-stone-900 text-amber-200'
                          : 'border-amber-600 bg-black text-amber-400'
                        : isUser
                        ? 'bg-[#0F1D36] text-white border-stone-950 shadow-gov-sm'
                        : 'bg-[#FBF9F5] text-stone-900 border-stone-300 shadow-gov-sm'
                    }`}
                  >
                    {/* Sender Header */}
                    <div className="flex items-center justify-between text-[11px] font-bold mb-2 pb-1 border-b border-current opacity-70">
                      <span className="flex items-center space-x-1">
                        {isUser ? (
                          <>
                            <UserIcon className="w-3.5 h-3.5 mr-1 text-amber-400" />
                            <span>CITIZEN (ನಾಗರಿಕರು)</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-700" />
                            <span>JAN SETU SEVA AGENT</span>
                          </>
                        )}
                      </span>
                      <span>{msg.created_at}</span>
                    </div>

                    {/* Formatted Content - whatever is shown here is what gets spoken */}
                    {renderFormattedContent(msg.content, !isUser)}

                    {/* Explicit Speak / Stop Button on Assistant Messages */}
                    {!isUser && !smsMode && (
                      <div className="mt-3 pt-2 border-t border-stone-200 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => handleSpeakClick(msg.content, msg.id || '')}
                          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded text-xs font-bold border transition ${
                            isSpeakingThis
                              ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                              : 'bg-white hover:bg-stone-100 text-[#0F1D36] border-stone-800'
                          }`}
                          title="Click to speak response"
                        >
                          {isSpeakingThis ? (
                            <>
                              <Square className="w-3 h-3 text-rose-600 fill-rose-600" />
                              <span>{language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-blue-700" />
                              <span>{language === 'kn' ? 'ಧ್ವನಿ ಓದು (Speak)' : 'Listen'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Citations Box (collapsible / distinct from spoken text) */}
                    {msg.citations && msg.citations.length > 0 && !smsMode && (
                      <div className="mt-3 pt-2.5 border-t border-stone-300 bg-white/80 p-2.5 rounded border border-stone-200">
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-stone-800 mb-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Official Portals ({msg.citations.length}):</span>
                        </div>
                        <div className="space-y-1.5">
                          {msg.citations.map((c, idx) => (
                            <div key={idx} className="text-xs bg-white p-2 rounded border border-stone-200">
                              <div className="font-semibold text-[#0F1D36]">{c.source_name}</div>
                              <div className="text-[11px] text-stone-500">{c.department}</div>
                              <a
                                href={c.official_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-800 hover:underline mt-1"
                              >
                                <span>Official Portal Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Suggested Action Card Action */}
                    {msg.suggested_action_card && !smsMode && (
                      <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded text-xs text-stone-900 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-[#0F1D36]">
                            Generate Seva Action Card for {msg.suggested_action_card.service_name}?
                          </div>
                          <div className="text-[11px] text-stone-600 mt-0.5">
                            Calculates statutory eligibility and generates a personalized document checklist.
                          </div>
                        </div>
                        <button
                          onClick={() => onGenerateActionCard(msg.suggested_action_card.service_name)}
                          className="px-3 py-1.5 bg-[#0F1D36] text-white font-bold rounded hover:bg-[#182C4F] flex items-center space-x-1 shadow-gov-sm"
                        >
                          <span>Create Card</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center space-x-2 text-stone-600 text-xs py-2 px-3 bg-stone-100 rounded-full w-fit border border-stone-300">
                <Bot className="w-3.5 h-3.5 text-[#0F1D36] animate-spin" />
                <span>
                  {language === 'kn' ? 'ಉತ್ತರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...' : 'Reasoning with statutory government rules...'}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

        {/* ========================================================================= */}
        {/* BOTTOM CONTROLS (DIRECTLY ADAPTED FROM MINIPROJECT.ZIP)                   */}
        {/* "below the page auto speak on , text mode , speech mode. New chat"        */}
        {/* ========================================================================= */}
        <div className={`p-3 sm:p-4 border-t space-y-2.5 ${smsMode ? 'border-amber-700 bg-stone-900' : 'border-stone-800 bg-[#F4F0E8]'}`}>
          {/* Controls Toolbar: New Chat | Auto Speak ON/OFF */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            {/* Left Group: New Chat */}
            <button
              type="button"
              onClick={startNewConversation}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-stone-100 text-stone-800 border border-stone-800 shadow-gov-sm transition"
              title="Start new conversation"
            >
              <Plus className="w-3.5 h-3.5 text-blue-700" />
              <span>{language === 'kn' ? 'ಹೊಸ ಸಂಭಾಷಣೆ (New Chat)' : 'New Chat'}</span>
            </button>

            {/* Right Group: Auto Speak Toggle */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => {
                  if (speakingMsgId) stopSpeaking();
                  setAutoSpeak(!autoSpeak);
                }}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  autoSpeak
                    ? 'bg-[#0F1D36] text-amber-300 border-stone-950 shadow-gov-sm'
                    : 'bg-white text-stone-600 border-stone-400 hover:text-stone-900'
                }`}
                title="Toggle automatic speech on response"
              >
                <div className={`w-2 h-2 rounded-full ${autoSpeak ? 'bg-emerald-400 animate-pulse' : 'bg-stone-400'}`} />
                {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-amber-300" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{autoSpeak ? 'Auto Speak: ON' : 'Auto Speak: OFF'}</span>
              </button>
            </div>
          </div>

          {/* Input Row with Mic Voice Input and Text Field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2"
          >
            {/* Voice Input Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2.5 rounded border transition-colors ${
                isListening
                  ? 'bg-red-600 text-white border-red-800 animate-pulse'
                  : 'bg-white text-stone-800 border-stone-800 hover:bg-stone-100'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Click to speak'}
            >
              {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-red-600" />}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isListening
                  ? (language === 'kn' ? 'ಧ್ವನಿ ಆಲಿಸುತ್ತಿದೆ...' : 'Listening to voice...')
                  : smsMode
                  ? 'TYPE SMS (e.g. HELP SSP SCHOLARSHIP)...'
                  : (language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡದಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...' : 'Type your question in English, ಕನ್ನಡ, or हिंदी...')
              }
              className={`flex-1 px-3 py-2.5 rounded border text-sm focus:outline-none ${
                smsMode
                  ? 'bg-black text-amber-300 border-amber-600 font-mono placeholder-amber-700'
                  : 'bg-white text-stone-900 border-stone-800 placeholder-stone-400'
              }`}
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className={`px-4 py-2.5 rounded font-bold text-xs sm:text-sm border transition-colors flex items-center space-x-1 ${
                loading || !inputText.trim()
                  ? 'opacity-50 cursor-not-allowed bg-stone-400 text-white border-stone-500'
                  : 'bg-[#0F1D36] text-white border-stone-950 hover:bg-[#182C4F] shadow-gov-sm'
              }`}
            >
              <span>{language === 'kn' ? 'ಕಳುಹಿಸಿ' : 'Send'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
