import React, { useState, useRef, useEffect } from 'react';
import { Language, User } from '../types';
import { translations } from '../i18n/translations';
import {
  Compass,
  FileCheck,
  Shield,
  Layers,
  Settings,
  LogIn,
  LogOut,
  Wifi,
  WifiOff,
  Menu,
  X,
  UserCheck,
  Search,
  ChevronDown,
  Globe
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  isOnline: boolean;
  passportDocCount: number;
  onHeaderSearch?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  currentUser,
  onOpenAuth,
  onLogout,
  isOnline,
  passportDocCount,
  onHeaderSearch
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const t = translations[language] || translations.en;

  // Language options with native names
  const languages: Array<{ code: Language; name: string; native: string }> = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം' }
  ];

  const currentLangObj = languages.find((l) => l.code === language) || languages[0];

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Header navigation links - Grievance and AI Seva Assistant removed as requested
  const navLinks = [
    { id: 'landing', label: t.nav_home, icon: Compass },
    { id: 'services', label: t.nav_services, icon: Layers },
    { id: 'eligibility', label: 'Eligibility', icon: FileCheck },
    { id: 'documents', label: 'Upload & OCR', icon: FileCheck },
    { id: 'passport', label: t.nav_passport, icon: Shield, badge: passportDocCount > 0 ? passportDocCount : undefined },
    { id: 'action-cards', label: t.nav_action_cards, icon: FileCheck },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: t.nav_admin, icon: Settings }] : [])
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerSearchQuery.trim() && onHeaderSearch) {
      onHeaderSearch(headerSearchQuery.trim());
      setHeaderSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FBF9F5] border-b border-stone-800/80 shadow-sm">
      {/* Top micro-bar */}
      <div className="bg-[#0F1D36] text-white px-4 py-1 text-xs flex justify-between items-center">
        <div className="flex items-center space-x-2 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>GOVERNMENT SERVICE DIGITAL ASSISTANT – KARNATAKA & BHARAT</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            {isOnline ? (
              <span className="flex items-center text-emerald-300">
                <Wifi className="w-3.5 h-3.5 mr-1" /> Online
              </span>
            ) : (
              <span className="flex items-center text-amber-300">
                <WifiOff className="w-3.5 h-3.5 mr-1" /> Low Connectivity Mode
              </span>
            )}
          </div>
          <div className="hidden sm:flex items-center space-x-1 border-l border-stone-600 pl-3">
            <span>Toll-Free Sakala: <strong>1902</strong></span>
          </div>
        </div>
      </div>

      {/* Main navigation row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Brand: Image Logo + ONLY "JAN SETU" beside it */}
          <div
            onClick={() => handleNavClick('landing')}
            className="flex items-center space-x-3 cursor-pointer group shrink-0"
          >
            <img
              src="/logo.png"
              alt="JAN SETU"
              className="w-10 h-10 object-contain rounded-lg border border-stone-900 shadow-gov-sm group-hover:scale-105 transition-transform bg-[#0F1D36]"
            />
            <span className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36] tracking-tight">
              JAN SETU
            </span>
          </div>

          {/* Small Search Engine in Header */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center relative flex-1 max-w-xs mx-2"
          >
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={headerSearchQuery}
              onChange={(e) => setHeaderSearchQuery(e.target.value)}
              placeholder="Search schemes, services..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-800 rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0F1D36] shadow-gov-sm font-medium"
            />
          </form>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative px-3 py-1.5 text-xs font-semibold rounded transition-all duration-150 flex items-center space-x-1.5 ${
                    isActive
                      ? 'bg-[#0F1D36] text-white shadow-gov-sm'
                      : 'text-stone-700 hover:text-stone-900 hover:bg-stone-200/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-stone-950 font-bold text-[10px] rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right controls: Language Dropdown with Arrow + User Auth */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Language Dropdown with arrow */}
            <div className="relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold border border-stone-800 rounded-lg bg-white text-stone-900 shadow-gov-sm hover:bg-stone-50 transition-colors"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#0F1D36]" />
                <span>{currentLangObj.native}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-stone-600 transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white border-2 border-stone-900 rounded-lg shadow-gov-lg py-1 z-50">
                  <div className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 border-b border-stone-200">
                    Select Language
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-stone-100 transition-colors ${
                        language === lang.code ? 'bg-amber-50 text-[#0F1D36] font-bold' : 'text-stone-800'
                      }`}
                    >
                      <span>{lang.native}</span>
                      <span className="text-[10px] text-stone-400 uppercase font-mono">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Session */}
            {currentUser ? (
              <div className="flex items-center space-x-1 pl-1">
                <button
                  onClick={() => handleNavClick('profile')}
                  className="px-2.5 py-1.5 text-xs font-bold border border-stone-800 rounded-lg bg-[#F4F0E8] text-[#0F1D36] hover:bg-stone-200 transition-colors flex items-center space-x-1 shadow-gov-sm"
                  title="View Citizen Profile"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline truncate max-w-[100px]">
                    {currentUser.name || currentUser.username}
                  </span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-1.5 text-stone-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 transition-colors"
                  title={t.nav_logout}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-3 py-1.5 text-xs font-bold bg-[#0F1D36] text-white rounded-lg border border-stone-900 shadow-gov-sm hover:bg-[#182C4F] transition-all flex items-center space-x-1"
              >
                <LogIn className="w-3.5 h-3.5 mr-1" />
                <span>{t.nav_login}</span>
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 rounded-lg border border-stone-800 text-stone-800 hover:bg-stone-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-stone-800 bg-[#FBF9F5] px-4 pt-3 pb-5 space-y-2">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="flex items-center relative mb-2">
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={headerSearchQuery}
              onChange={(e) => setHeaderSearchQuery(e.target.value)}
              placeholder="Search schemes, services..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-stone-800 rounded-lg text-stone-900 font-medium"
            />
          </form>

          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-lg border ${
                  isActive
                    ? 'bg-[#0F1D36] text-white border-stone-900'
                    : 'text-stone-800 border-transparent hover:bg-stone-200'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 bg-amber-500 text-stone-950 font-bold text-xs rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          {currentUser && (
            <button
              onClick={() => handleNavClick('profile')}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm font-semibold rounded-lg border border-stone-300 text-stone-800"
            >
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>Citizen Profile ({currentUser.name || currentUser.username})</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
