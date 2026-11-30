import {
  User,
  CitizenProfile,
  Scheme,
  EligibilityResult,
  DocumentRecord,
  SevaPassport,
  SevaActionCard,
  GrievanceRecord,
  Language,
  ChatMessage
} from '../types';

const API_BASE = 'http://localhost:8000/api';

// Token Management
export const getToken = (): string | null => localStorage.getItem('jan_setu_token');
export const setToken = (token: string): void => localStorage.setItem('jan_setu_token', token);
export const removeToken = (): void => {
  localStorage.removeItem('jan_setu_token');
  localStorage.removeItem('jan_setu_user');
};

export const getStoredUser = (): User | null => {
  const u = localStorage.getItem('jan_setu_user');
  if (!u) return null;
  try {
    return JSON.parse(u);
  } catch {
    return null;
  }
};

export const setStoredUser = (user: User): void => {
  localStorage.setItem('jan_setu_user', JSON.stringify(user));
};

const authHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

// 1. Health
export const checkBackendHealth = async () => {
  try {
    const res = await fetch('http://localhost:8000/health');
    return await res.json();
  } catch (e) {
    return { status: 'offline', error: String(e) };
  }
};

// 2. Authentication
export const registerUser = async (data: {
  name?: string;
  mobile_number?: string;
  username?: string;
  email?: string;
  password: string;
  phone?: string;
  preferred_language?: string;
}) => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Registration failed');
  }
  const result = await res.json();
  setToken(result.access_token);
  setStoredUser(result.user);
  return result;
};

export const loginUser = async (
  identifierOrOptions: string | { name?: string; mobile_number?: string; password: string },
  passwordParam?: string
) => {
  const body = typeof identifierOrOptions === 'string'
    ? { username_or_email: identifierOrOptions, password: passwordParam }
    : identifierOrOptions;

  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Login failed');
  }
  const result = await res.json();
  setToken(result.access_token);
  setStoredUser(result.user);
  return result;
};

export const demoLogin = async (profileType: 'student' | 'senior' | 'farmer' | 'admin') => {
  const res = await fetch(`${API_BASE}/auth/demo-login/${profileType}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Demo login failed');
  }
  const result = await res.json();
  setToken(result.access_token);
  setStoredUser(result.user);
  return result;
};

export const getMe = async () => {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Session expired');
  return await res.json();
};

export const logoutCitizen = () => {
  removeToken();
};

// 3. Citizen Profile & Passport
export const getCitizenProfile = async (): Promise<CitizenProfile> => {
  const res = await fetch(`${API_BASE}/citizen/profile`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load profile');
  return await res.json();
};

export const updateCitizenProfile = async (updates: Partial<CitizenProfile>) => {
  const res = await fetch(`${API_BASE}/citizen/profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(updates)
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return await res.json();
};

export const getSevaPassport = async (): Promise<SevaPassport> => {
  const res = await fetch(`${API_BASE}/citizen/passport`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load Seva Passport');
  return await res.json();
};

export const grantConsent = async (dataScope: string, purpose: string, granted: boolean = true) => {
  const res = await fetch(`${API_BASE}/citizen/consent`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ data_scope: dataScope, purpose, granted })
  });
  return await res.json();
};

// 4. Schemes & Directory
export const listSchemes = async (category?: string, search?: string): Promise<Scheme[]> => {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.append('category', category);
  if (search) params.append('search', search);

  const res = await fetch(`${API_BASE}/schemes?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load schemes');
  return await res.json();
};

export const getSchemeDetail = async (slugOrId: string | number): Promise<Scheme> => {
  const res = await fetch(`${API_BASE}/schemes/${slugOrId}`);
  if (!res.ok) throw new Error('Failed to load scheme details');
  return await res.json();
};

export const getCategories = async () => {
  const res = await fetch(`${API_BASE}/schemes/categories`);
  return await res.json();
};

// 5. Deterministic Eligibility Checker
export const checkEligibility = async (params: {
  scheme_slug?: string;
  scheme_id?: number;
  profile_override?: any;
}): Promise<EligibilityResult> => {
  const res = await fetch(`${API_BASE}/eligibility/check`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Eligibility check failed');
  return await res.json();
};

// 6. Smart Document Intelligence & OCR
export const uploadAndAnalyzeDocument = async (file: File, targetSchemeId?: number) => {
  const token = getToken();
  const formData = new FormData();
  formData.append('file', file);
  if (targetSchemeId) {
    formData.append('target_scheme_id', targetSchemeId.toString());
  }

  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: formData
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Document upload and OCR failed');
  }
  return await res.json();
};

export const confirmDocumentToPassport = async (
  documentType: string,
  extractedData: any,
  temporaryFilePath: string,
  originalFilename: string,
  consentForReuse: boolean
) => {
  const res = await fetch(`${API_BASE}/documents/confirm`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      document_type: documentType,
      extracted_data: extractedData,
      temporary_file_path: temporaryFilePath,
      original_filename: originalFilename,
      consent_for_reuse: consentForReuse
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to save document to Seva Passport');
  }
  return await res.json();
};

export const getUploadedDocumentsHistory = async () => {
  const res = await fetch(`${API_BASE}/documents/history`, {
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to load upload history');
  return await res.json();
};

export const deleteTempDocument = async (temporaryFilePath: string) => {
  const token = getToken();
  const formData = new FormData();
  formData.append('temporary_file_path', temporaryFilePath);
  const res = await fetch(`${API_BASE}/documents/delete-temp`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: formData
  });
  return await res.json();
};

export const deleteStoredDocument = async (documentId: number) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to delete document');
  }
  return await res.json();
};

export const updateStoredDocument = async (documentId: number, extractedData: any) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ extracted_data: extractedData })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to update document data');
  }
  return await res.json();
};

export const getDocumentDetails = async (documentId: number) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to load document details');
  return await res.json();
};

// 7. AI Seva Agent & RAG Chat
export const sendChatMessage = async (
  message: string,
  language: Language = 'en',
  sessionUuid?: string,
  mode: string = 'standard'
) => {
  const res = await fetch(`${API_BASE}/chat/query`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ message, language, session_uuid: sessionUuid, mode })
  });
  if (!res.ok) throw new Error('Failed to contact Seva Agent');
  return await res.json();
};

export const getChatHistory = async (sessionUuid: string) => {
  const res = await fetch(`${API_BASE}/chat/history/${sessionUuid}`);
  return await res.json();
};

// 8. Seva Action Cards
export const listActionCards = async (): Promise<SevaActionCard[]> => {
  const res = await fetch(`${API_BASE}/action-cards`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load Action Cards');
  return await res.json();
};

export const generateActionCard = async (schemeSlugOrId: string | number): Promise<SevaActionCard> => {
  const res = await fetch(`${API_BASE}/action-cards/generate/${schemeSlugOrId}`, {
    method: 'POST',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to generate Action Card');
  return await res.json();
};

export const deleteActionCard = async (cardId: number) => {
  const res = await fetch(`${API_BASE}/action-cards/${cardId}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return await res.json();
};

// 9. Grievance Intelligence
export const draftGrievance = async (params: {
  citizen_statement: string;
  department?: string;
  location?: string;
  incident_date?: string;
  relief_sought?: string;
}) => {
  const res = await fetch(`${API_BASE}/grievances/draft`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Failed to formulate grievance draft');
  return await res.json();
};

export const submitGrievance = async (payload: {
  department: string;
  title: string;
  details: string;
  location?: string;
  incident_date?: string;
  relief_sought: string;
}) => {
  const res = await fetch(`${API_BASE}/grievances/submit`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Grievance submission failed');
  return await res.json();
};

export const listCitizenGrievances = async (): Promise<GrievanceRecord[]> => {
  const res = await fetch(`${API_BASE}/grievances`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load grievances');
  return await res.json();
};

export const trackGrievanceByRef = async (ref: string): Promise<GrievanceRecord> => {
  const res = await fetch(`${API_BASE}/grievances/track/${ref}`);
  if (!res.ok) throw new Error('Reference not found');
  return await res.json();
};

// 10. Voice Services
export const transcribeAudio = async (audioBlob: Blob, language: Language = 'en') => {
  const formData = new FormData();
  formData.append('audio_file', audioBlob, 'recording.webm');
  formData.append('language', language);

  const res = await fetch(`${API_BASE}/voice/transcribe`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('Voice transcription failed');
  return await res.json();
};

// 11. Admin Services
export const getAdminStats = async () => {
  const res = await fetch(`${API_BASE}/admin/stats`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Admin stats failed');
  return await res.json();
};

export const listAdminSources = async () => {
  const res = await fetch(`${API_BASE}/admin/sources`, { headers: authHeaders() });
  return await res.json();
};

export const uploadOfficialDocument = async (formData: FormData) => {
  const token = getToken();
  const res = await fetch(`${API_BASE}/admin/sources/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: formData
  });
  if (!res.ok) throw new Error('Document ingestion failed');
  return await res.json();
};
