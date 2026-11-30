import React, { useState, useEffect } from 'react';
import { Language, User, Scheme } from './types';
import { translations } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { AiSevaAgentView } from './components/AiSevaAgentView';
import { ServiceDirectoryView } from './components/ServiceDirectoryView';
import { SchemeDetailView } from './components/SchemeDetailView';
import { EligibilityCheckerView } from './components/EligibilityCheckerView';
import { DocumentUploadOcrView } from './components/DocumentUploadOcrView';
import { SevaPassportView } from './components/SevaPassportView';
import { SavedActionCardsView } from './components/SavedActionCardsView';
import { GrievanceDashboardView } from './components/GrievanceDashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ProfileView } from './components/ProfileView';
import { LoginView } from './components/LoginView';
import { CitizenWelcomeGate } from './components/CitizenWelcomeGate';
import { BriefModal } from './components/BriefModal';
import {
  getStoredUser,
  logoutCitizen,
  generateActionCard,
  getSevaPassport,
  checkBackendHealth
} from './services/api';
import { WifiOff, AlertTriangle } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('landing');
  const [language, setLanguage] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isWelcomeGateOpen, setIsWelcomeGateOpen] = useState(false);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [passportDocCount, setPassportDocCount] = useState(0);

  // Cross-view navigation state
  const [chatInitialQuery, setChatInitialQuery] = useState<string | undefined>(undefined);
  const [chatInitialMode, setChatInitialMode] = useState<string>('standard');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const t = translations[language] || translations.en;

  // Initialize stored session and passport count
  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setCurrentUser(user);
      if (user.preferred_language) {
        setLanguage(user.preferred_language);
      }
      refreshPassportCount();
    } else {
      // Citizen enters the portal: display the Welcome & Login Gateway
      setIsWelcomeGateOpen(true);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const refreshPassportCount = async () => {
    try {
      const data = await getSevaPassport();
      if (data && data.stored_documents) {
        setPassportDocCount(data.stored_documents.length);
      }
    } catch {
      // Guest or offline
    }
  };

  const handleLogout = () => {
    logoutCitizen();
    setCurrentUser(null);
    setPassportDocCount(0);
    setActiveTab('landing');
  };

  // Central search from Landing Page
  const handleLandingSearch = (query: string, mode: string = 'standard') => {
    setChatInitialQuery(query);
    setChatInitialMode(mode);
    setActiveTab('chat');
  };

  // Navigate to service directory
  const handleNavigateToServices = (category?: string) => {
    setActiveTab('services');
  };

  // Direct scheme selection
  const handleSelectScheme = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setActiveTab('scheme-detail');
  };

  // Direct eligibility check
  const handleCheckEligibility = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setActiveTab('eligibility');
  };

  // Generate Action Card
  const handleGenerateActionCard = async (schemeSlugOrId: string | number) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    try {
      await generateActionCard(schemeSlugOrId);
      setActiveTab('action-cards');
    } catch (err: any) {
      alert(`Could not generate card: ${err.message}`);
    }
  };

  // Start voice or search from landing page
  const handleStartVoice = () => {
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-stone-900 font-sans selection:bg-amber-200">
      {/* Offline Mode Banner */}
      {!isOnline && (
        <div className="bg-amber-800 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center space-x-2">
          <WifiOff className="w-4 h-4 text-amber-300" />
          <span>{t.offline_mode_banner}</span>
        </div>
      )}

      {/* Persistent Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        setLanguage={setLanguage}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        isOnline={isOnline}
        passportDocCount={passportDocCount}
        onHeaderSearch={handleLandingSearch}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingView
            language={language}
            onSearchSubmit={handleLandingSearch}
            onNavigateToServices={handleNavigateToServices}
            onOpenBrief={() => setIsBriefOpen(true)}
            onStartVoice={handleStartVoice}
          />
        )}

        {activeTab === 'chat' && (
          <AiSevaAgentView
            language={language}
            initialQuery={chatInitialQuery}
            initialMode={chatInitialMode}
            onGenerateActionCard={handleGenerateActionCard}
            onOpenBrief={() => setIsBriefOpen(true)}
          />
        )}

        {activeTab === 'services' && (
          <ServiceDirectoryView
            language={language}
            onSelectScheme={handleSelectScheme}
            onCheckEligibility={handleCheckEligibility}
          />
        )}

        {activeTab === 'scheme-detail' && selectedScheme && (
          <SchemeDetailView
            scheme={selectedScheme}
            language={language}
            onBack={() => setActiveTab('services')}
            onCheckEligibility={handleCheckEligibility}
            onUploadDocs={() => setActiveTab('documents')}
          />
        )}

        {activeTab === 'eligibility' && (
          <EligibilityCheckerView
            language={language}
            preselectedScheme={selectedScheme}
            onGenerateActionCard={handleGenerateActionCard}
            onUploadDocs={() => setActiveTab('documents')}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentUploadOcrView
            language={language}
            onSavedToPassport={() => {
              refreshPassportCount();
              setActiveTab('passport');
            }}
          />
        )}

        {activeTab === 'passport' && (
          <SevaPassportView
            language={language}
            onNavigateToUpload={() => setActiveTab('documents')}
          />
        )}

        {activeTab === 'action-cards' && (
          <SavedActionCardsView
            language={language}
            onNavigateToUpload={() => setActiveTab('documents')}
          />
        )}

        {activeTab === 'grievance' && (
          <GrievanceDashboardView language={language} />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView language={language} />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            language={language}
            currentUser={currentUser}
            onProfileUpdated={refreshPassportCount}
          />
        )}
      </main>

      {/* Citizen Entrance Gateway / Login Interface */}
      <CitizenWelcomeGate
        language={language}
        isOpen={isWelcomeGateOpen}
        onClose={() => setIsWelcomeGateOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          if (user.preferred_language) {
            setLanguage(user.preferred_language);
          }
          refreshPassportCount();
          setIsWelcomeGateOpen(false);
        }}
        onContinueAsGuest={() => {
          setIsWelcomeGateOpen(false);
        }}
      />

      {/* Standard Auth Modal */}
      <LoginView
        language={language}
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          refreshPassportCount();
        }}
      />

      {/* Governance & Architecture Brief Modal */}
      <BriefModal
        isOpen={isBriefOpen}
        onClose={() => setIsBriefOpen(false)}
      />
    </div>
  );
};

export default App;
