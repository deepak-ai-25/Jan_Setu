import React, { useState, useEffect } from 'react';
import { CitizenProfile, Language, User } from '../types';
import { getCitizenProfile, updateCitizenProfile } from '../services/api';
import {
  UserCheck,
  ShieldCheck,
  Save,
  CheckCircle2,
  Lock,
  Compass,
  AlertCircle
} from 'lucide-react';

interface ProfileViewProps {
  language: Language;
  currentUser: User | null;
  onProfileUpdated?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  language,
  currentUser,
  onProfileUpdated
}) => {
  const [profile, setProfile] = useState<CitizenProfile>({
    full_name: currentUser?.username || 'Citizen',
    preferred_language: language,
    state: 'Karnataka',
    district: 'Dharwad',
    taluk: 'Hubballi',
    age: 20,
    gender: 'Female',
    occupation: 'Student',
    caste_category: 'SC',
    annual_income: 85000,
    land_holding_acres: 0.0,
    has_disability: false,
    is_student: true,
    education_level: 'B.Sc Computer Science',
    ration_card_type: 'BPL',
    seva_passport_enabled: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await getCitizenProfile();
      if (data) setProfile(data);
    } catch {
      // Guest or local fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    try {
      await updateCitizenProfile(profile);
      setSaveSuccess(true);
      if (onProfileUpdated) onProfileUpdated();
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-stone-100 text-xs font-bold text-stone-800 mb-2">
          <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Citizen Digital Identity & Service Parameters</span>
        </div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          Citizen Assistance Profile
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Keep your information up-to-date so the Deterministic Eligibility Engine can accurately assess your welfare entitlements.
        </p>
      </div>

      <div className="border-2 border-stone-900 rounded-lg bg-white p-6 sm:p-8 shadow-gov-lg">
        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Section 1: Basic Information */}
          <div>
            <h3 className="font-serif font-bold text-sm text-[#0F1D36] border-b border-stone-200 pb-2 mb-3">
              1. Basic Personal Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Full Legal Name:</label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Age (Years):</label>
                <input
                  type="number"
                  value={profile.age ?? ''}
                  onChange={(e) => setProfile({ ...profile, age: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Gender:</label>
                <select
                  value={profile.gender || 'Female'}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Transgender">Transgender</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Domicile & Location */}
          <div>
            <h3 className="font-serif font-bold text-sm text-[#0F1D36] border-b border-stone-200 pb-2 mb-3">
              2. Domicile & Administrative Location
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-stone-700 mb-1">State:</label>
                <input
                  type="text"
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">District:</label>
                <input
                  type="text"
                  value={profile.district || ''}
                  onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                  placeholder="e.g. Dharwad, Belagavi, Uttara Kannada"
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Taluk / Panchayat:</label>
                <input
                  type="text"
                  value={profile.taluk || ''}
                  onChange={(e) => setProfile({ ...profile, taluk: e.target.value })}
                  placeholder="e.g. Hubballi, Haliyal, Bailhongal"
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Socio-Economic Profile */}
          <div>
            <h3 className="font-serif font-bold text-sm text-[#0F1D36] border-b border-stone-200 pb-2 mb-3">
              3. Socio-Economic & Welfare Criteria
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Social Category (Caste Group):</label>
                <select
                  value={profile.caste_category || 'SC'}
                  onChange={(e) => setProfile({ ...profile, caste_category: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                >
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                  <option value="Cat-1">Category-1 (OBC)</option>
                  <option value="2A">Category 2A</option>
                  <option value="2B">Category 2B</option>
                  <option value="3A">Category 3A</option>
                  <option value="3B">Category 3B</option>
                  <option value="General">General / Open</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Annual Family Income (₹):</label>
                <input
                  type="number"
                  value={profile.annual_income ?? ''}
                  onChange={(e) => setProfile({ ...profile, annual_income: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g. 85000"
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Occupation:</label>
                <select
                  value={profile.occupation || 'Student'}
                  onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                >
                  <option value="Student">Student (Post-Matric / Higher Ed)</option>
                  <option value="Senior Citizen / Retired">Senior Citizen / Retired</option>
                  <option value="Farmer">Farmer (Landholding)</option>
                  <option value="Daily Wage / Laborer">Daily Wage / Laborer</option>
                  <option value="Self-Employed">Self-Employed / Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Cultivable Landholding (Acres):</label>
                <input
                  type="number"
                  step="0.1"
                  value={profile.land_holding_acres ?? 0.0}
                  onChange={(e) => setProfile({ ...profile, land_holding_acres: Number(e.target.value) })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Ration Card Type:</label>
                <select
                  value={profile.ration_card_type || 'BPL'}
                  onChange={(e) => setProfile({ ...profile, ration_card_type: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded font-semibold text-stone-900"
                >
                  <option value="BPL">BPL (Priority Household - PHH)</option>
                  <option value="AAY">AAY (Antyodaya Anna Yojana)</option>
                  <option value="APL">APL (Non-Priority Household)</option>
                  <option value="None">None</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center space-x-2 cursor-pointer pb-2">
                  <input
                    type="checkbox"
                    checked={profile.is_student || false}
                    onChange={(e) => setProfile({ ...profile, is_student: e.target.checked })}
                    className="rounded border-stone-400"
                  />
                  <span className="font-semibold text-stone-800">Currently Enrolled Student</span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 4: Seva Passport Consent Setting */}
          <div className="p-4 bg-[#FBF9F5] border border-stone-300 rounded space-y-2">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.seva_passport_enabled}
                onChange={(e) => setProfile({ ...profile, seva_passport_enabled: e.target.checked })}
                className="mt-0.5 rounded border-stone-400"
              />
              <div>
                <span className="font-bold text-stone-900 block text-xs">
                  Enable Jan Setu Seva Passport Digital Assistance
                </span>
                <p className="text-stone-600 text-[11px] leading-relaxed mt-0.5">
                  Allows authorized, consent-based reuse of your verified documents across state and central public schemes. Aadhaar numbers are never stored in raw unmasked form.
                </p>
              </div>
            </label>
          </div>

          {saveSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded font-bold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Citizen Profile successfully updated and saved!</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#0F1D36] text-white font-bold rounded border border-stone-950 shadow-gov hover:bg-[#182C4F] flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Updating...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
