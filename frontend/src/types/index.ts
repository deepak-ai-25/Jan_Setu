export type Language = 'en' | 'kn' | 'hi' | 'te' | 'ta' | 'ml';

export interface User {
  id: number;
  username: string;
  name?: string;
  mobile_number?: string;
  email?: string;
  phone?: string;
  role: 'citizen' | 'admin';
  preferred_language: Language;
}

export interface CitizenProfile {
  id?: number;
  user_id?: number;
  full_name: string;
  preferred_language: Language;
  state: string;
  district?: string;
  taluk?: string;
  age?: number;
  gender?: string;
  occupation?: string;
  caste_category?: string;
  annual_income?: number;
  land_holding_acres: number;
  has_disability: boolean;
  is_student: boolean;
  education_level?: string;
  ration_card_type?: string;
  seva_passport_enabled: boolean;
}

export interface SchemeRules {
  min_age?: number;
  max_age?: number;
  max_income?: number;
  allowed_categories?: string[];
  allowed_occupations?: string[];
  required_state?: string;
  required_documents: string[];
  special_conditions?: Array<{ id: string; desc: string }>;
}

export interface Scheme {
  id: number;
  slug: string;
  scheme_name: string;
  scheme_name_kn?: string;
  scheme_name_hi?: string;
  department: string;
  state: string;
  category: string;
  description: string;
  description_kn?: string;
  description_hi?: string;
  benefit_details?: string;
  official_url: string;
  application_process?: string;
  source_reference: string;
  last_verified_date: string;
  rules?: SchemeRules;
}

export interface EligibilityResult {
  scheme_id: number;
  scheme_name: string;
  department: string;
  status: 'Potentially Eligible' | 'Not Eligible' | 'Insufficient Information';
  conditions_satisfied: string[];
  conditions_not_satisfied: string[];
  missing_information: string[];
  required_documents: string[];
  available_documents: string[];
  missing_documents: string[];
  explanation: string;
  official_application_url: string;
  source_reference: string;
  last_verified_date: string;
  disclaimer: string;
}

export interface DocumentRecord {
  id: number;
  document_type: string;
  document_type_label: string;
  original_filename: string;
  file_path?: string;
  file_url?: string;
  file_size_bytes: number;
  verification_status: string;
  confidence_score: number;
  is_pii_masked: boolean;
  consent_for_reuse: boolean;
  uploaded_at: string;
  extracted_text?: string;
  extracted_data?: Record<string, any>;
  masked_preview: Record<string, string>;
}

export interface SevaPassport {
  passport_id: string;
  citizen_name: string;
  preferred_language: Language;
  state: string;
  district?: string;
  annual_income?: number;
  caste_category?: string;
  age?: number;
  gender?: string;
  ration_card_type?: string;
  land_holding_acres?: number;
  verified_parameters?: Record<string, any>;
  documents_count: number;
  stored_documents: DocumentRecord[];
  active_consents: Array<{ id: number; data_scope: string; purpose: string; granted_at: string }>;
  disclaimer: string;
}

export interface SevaActionCard {
  id: number;
  user_id: number;
  scheme_id?: number;
  service_name: string;
  eligibility_status: string;
  eligibility_details: any;
  available_docs: string[];
  missing_docs: string[];
  next_steps: string[];
  official_url: string;
  citations: Array<{ source_name: string; department: string; official_url: string; verified_date?: string }>;
  progress_percent: number;
  is_saved: boolean;
  created_at: string;
  updated_at?: string;
}

export interface GrievanceTimelineItem {
  status: string;
  timestamp: string;
  remarks: string;
}

export interface GrievanceRecord {
  id: number;
  tracking_ref: string;
  user_id: number;
  department: string;
  title: string;
  details: string;
  location?: string;
  incident_date?: string;
  relief_sought: string;
  status: string;
  status_timeline: GrievanceTimelineItem[];
  official_portal_url?: string;
  is_demo_mode: boolean;
  disclaimer_notice: string;
  created_at: string;
}

export interface CitationItem {
  source_name: string;
  department: string;
  section_or_page?: string;
  official_url: string;
  verified_date?: string;
}

export interface ChatMessage {
  id?: number | string;
  role: 'user' | 'assistant';
  content: string;
  language: Language;
  citations?: CitationItem[];
  suggested_action_card?: any;
  created_at?: string;
}
