import React, { useState } from 'react';
import { Language, User } from '../types';
import { loginUser } from '../services/api';
import {
  Lock,
  User as UserIcon,
  Phone,
  X,
  ArrowRight
} from 'lucide-react';

interface CitizenWelcomeGateProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  onContinueAsGuest: () => void;
}

export const CitizenWelcomeGate: React.FC<CitizenWelcomeGateProps> = ({
  language,
  isOpen,
  onClose,
  onLoginSuccess,
  onContinueAsGuest
}) => {
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobileNumber.trim() || !password.trim()) {
      setErrorMsg('Please enter Name, Mobile Number, and Password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await loginUser({
        name: name.trim(),
        mobile_number: mobileNumber.trim(),
        password: password.trim()
      });
      onLoginSuccess(res.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-[#FBF9F5] border-2 border-stone-900 rounded-xl max-w-md w-full p-6 sm:p-8 shadow-gov-lg relative space-y-5 animate-in fade-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded text-stone-500 hover:text-stone-950 transition-colors"
          title="Close or explore"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center">
          <img
            src="/logo.png"
            alt="JAN SETU"
            className="w-12 h-12 object-contain rounded-lg border border-stone-900 shadow-gov-sm mx-auto mb-2.5"
          />
          <h2 className="font-serif font-black text-2xl text-[#0F1D36] tracking-tight">
            JAN SETU
          </h2>
          <p className="text-xs text-stone-600 mt-0.5 font-medium">
            Citizen Portal Login
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-900 border border-red-300 rounded text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Form with 3 fields: Name, Mobile Number, Password */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-stone-800 mb-1 flex items-center space-x-1">
              <UserIcon className="w-3.5 h-3.5 text-stone-600" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full p-3 border border-stone-800 rounded bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0F1D36]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-stone-800 mb-1 flex items-center space-x-1">
              <Phone className="w-3.5 h-3.5 text-stone-600" />
              <span>Mobile Number</span>
            </label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full p-3 border border-stone-800 rounded bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0F1D36]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-stone-800 mb-1 flex items-center space-x-1">
              <Lock className="w-3.5 h-3.5 text-stone-600" />
              <span>Password</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 border border-stone-800 rounded bg-white text-stone-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0F1D36]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#0F1D36] text-white font-bold rounded hover:bg-[#182C4F] border border-stone-950 shadow-gov-sm active:scale-95 transition-all text-xs mt-2"
          >
            {loading ? 'Entering Portal...' : 'Sign In / Register'}
          </button>
        </form>

        {/* Continue as Guest option */}
        <div className="pt-3 border-t border-stone-200 text-center">
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="text-xs text-stone-600 hover:text-stone-950 font-bold inline-flex items-center space-x-1 transition-colors"
          >
            <span>Continue as Guest Citizen</span>
            <ArrowRight className="w-3.5 h-3.5 text-stone-600" />
          </button>
        </div>
      </div>
    </div>
  );
};
