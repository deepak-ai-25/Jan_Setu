import React, { useState, useEffect } from 'react';
import { SevaPassport, DocumentRecord, Language } from '../types';
import { getSevaPassport, deleteStoredDocument } from '../services/api';
import {
  Shield,
  FileText,
  Trash2,
  Lock,
  Eye,
  CheckCircle,
  AlertCircle,
  Upload,
  Calendar,
  X,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCode,
  CreditCard,
  Check
} from 'lucide-react';

interface SevaPassportViewProps {
  language: Language;
  onNavigateToUpload: () => void;
}

export const SevaPassportView: React.FC<SevaPassportViewProps> = ({
  language,
  onNavigateToUpload
}) => {
  const [passport, setPassport] = useState<SevaPassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [viewRawTextDocId, setViewRawTextDocId] = useState<number | null>(null);

  useEffect(() => {
    loadPassport();
  }, []);

  const loadPassport = async () => {
    setLoading(true);
    try {
      const data = await getSevaPassport();
      setPassport(data);
    } catch (err) {
      console.error("Failed to load Seva Passport:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPassport();
  };

  const handleDelete = async (docId: number, title?: string) => {
    const docName = title || "this certificate";
    if (!window.confirm(`Are you sure you want to permanently delete "${docName}" from your Seva Passport?\n\nThis will remove the file and update your verified profile parameters.`)) {
      return;
    }

    try {
      await deleteStoredDocument(docId);
      await loadPassport();
    } catch (err: any) {
      alert(`Error deleting document: ${err.message || 'Operation failed'}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4 mb-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-stone-100 text-xs font-bold text-stone-800 mb-2">
            <Shield className="w-3.5 h-3.5 text-blue-900" />
            <span>Citizen Digital Assistance Profile</span>
            <span className="text-emerald-700 font-mono text-[10px] ml-1 bg-emerald-50 px-1 rounded border border-emerald-300">
              OCR Synchronized
            </span>
          </div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
            Jan Setu Seva Passport
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
            Consent-governed digital repository. Data extracted from your verified documents automatically synchronizes
            with your citizen profile so you never re-enter certificates.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-3 py-1.5 text-xs font-bold rounded border border-stone-300 bg-white hover:bg-stone-50 flex items-center space-x-1 shadow-gov-sm transition-colors"
            title="Refresh Seva Passport vault"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-stone-700 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          <button
            onClick={onNavigateToUpload}
            className="px-3 py-1.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-900 hover:bg-[#182C4F] flex items-center space-x-1 shadow-gov-sm transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Certificate</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-stone-500 text-xs font-mono">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-stone-400" />
          Synchronizing verified documents and citizen profile...
        </div>
      ) : passport ? (
        <div className="space-y-6">
          {/* Passport Identity Card */}
          <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500">
                  Passport Assistance Identifier
                </span>
                <div className="font-serif font-black text-xl sm:text-2xl text-[#0F1D36]">
                  {passport.passport_id}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono px-3 py-1 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded font-bold flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Status: Active & Secure</span>
                </span>
              </div>
            </div>

            {/* Profile Parameters Synchronized with OCR */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 text-xs border-b border-stone-100">
              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Citizen Name
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block truncate">
                  {passport.citizen_name || 'Guest Citizen'}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Annual Income
                </span>
                <span className="font-bold text-emerald-800 text-sm mt-0.5 block">
                  {passport.annual_income && Number(passport.annual_income) > 0
                    ? `₹${Number(passport.annual_income).toLocaleString('en-IN')}`
                    : 'Not Specified'}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Social Category / Caste
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {passport.caste_category || 'General'}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Jurisdiction
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {passport.district ? `${passport.district}, ` : ''}{passport.state}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Age & Gender
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {[passport.age ? `${passport.age} Yrs` : '', passport.gender || ''].filter(Boolean).join(' • ') || 'Not Specified'}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Ration Card Type
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {passport.ration_card_type || 'None'}
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Verified Documents
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {passport.documents_count} Stored
                </span>
              </div>

              <div className="p-2.5 bg-[#FBF9F5] border border-stone-200 rounded">
                <span className="text-stone-500 block text-[10px] font-mono font-bold uppercase">
                  Active Consents
                </span>
                <span className="font-bold text-stone-900 text-sm mt-0.5 block">
                  {passport.active_consents.length} Granted
                </span>
              </div>
            </div>

            {/* Privacy & Governance Notice */}
            <div className="mt-4 p-3 bg-[#FBF9F5] border border-stone-300 rounded text-xs text-stone-700 leading-relaxed">
              <div className="flex items-center space-x-1.5 font-bold text-stone-900 mb-1">
                <Lock className="w-3.5 h-3.5 text-stone-700" />
                <span>Strict Citizen Privacy Guarantee:</span>
              </div>
              {passport.disclaimer}
            </div>
          </div>

          {/* Stored Documents Section */}
          <div className="border border-stone-900 rounded-lg bg-white p-6 shadow-gov">
            <div className="flex items-center justify-between mb-4 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#0F1D36]">
                  Stored Digital Certificates ({passport.stored_documents.length})
                </h3>
                <p className="text-xs text-stone-500">
                  Exact OCR extracted structured data verified and secured in your Seva Passport.
                </p>
              </div>

              <button
                onClick={onNavigateToUpload}
                className="px-3 py-1.5 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-900 hover:bg-[#182C4F] flex items-center space-x-1 shadow-gov-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Certificate</span>
              </button>
            </div>

            {passport.stored_documents.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-stone-300 rounded p-6 bg-stone-50">
                <FileText className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                <p className="text-stone-700 text-sm font-semibold">No certificates stored yet in Seva Passport.</p>
                <p className="text-stone-500 text-xs mt-1 max-w-md mx-auto">
                  Upload your Income, Caste, or Ration card once to reuse it across all state schemes with automated eligibility checks.
                </p>
                <button
                  onClick={onNavigateToUpload}
                  className="mt-4 px-4 py-2 bg-[#0F1D36] text-white text-xs font-bold rounded shadow-gov-sm hover:bg-[#182C4F]"
                >
                  Upload Certificate Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {passport.stored_documents.map((doc) => {
                  const data = doc.extracted_data || {};
                  const isAadhaar = doc.document_type === "aadhaar_card" || (doc.document_type_label || "").toLowerCase().includes("aadhaar");
                  const isExpandedRaw = viewRawTextDocId === doc.id;

                  return (
                    <div
                      key={doc.id}
                      className="border border-stone-800 rounded-lg bg-white p-5 shadow-gov transition-all hover:border-stone-900"
                    >
                      {/* Document Card Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded bg-[#0F1D36] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {isAadhaar ? (
                              <CreditCard className="w-5 h-5 text-amber-300" />
                            ) : (
                              <FileText className="w-5 h-5 text-stone-200" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-serif font-bold text-base text-[#0F1D36]">
                                {doc.document_type_label || doc.document_type}
                              </h4>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded border border-stone-300">
                                #{doc.id}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-stone-500 font-mono mt-0.5">
                              <span>{doc.original_filename}</span>
                              <span>•</span>
                              <span>
                                {doc.file_size_bytes ? `${(doc.file_size_bytes / 1024).toFixed(1)} KB` : 'PDF'}
                              </span>
                              <span>•</span>
                              <span>
                                {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'Recent'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 self-end sm:self-center">
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-300 font-bold flex items-center space-x-1">
                            <Check className="w-3 h-3 text-emerald-700" />
                            <span>{doc.verification_status || 'Verified in Passport'}</span>
                          </span>

                          {/* View Original File */}
                          {doc.file_url && (
                            <a
                              href={`http://localhost:8000${doc.file_url}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded border border-blue-300 flex items-center space-x-1"
                              title="Open original uploaded file"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>View File</span>
                            </a>
                          )}

                          {/* View Masked Data Modal Toggle */}
                          <button
                            onClick={() => setPreviewDoc(doc)}
                            className="px-2.5 py-1 text-xs font-bold text-stone-800 bg-stone-50 hover:bg-stone-100 rounded border border-stone-300 flex items-center space-x-1"
                            title="Inspect full masked parameters"
                          >
                            <Eye className="w-3 h-3 text-stone-700" />
                            <span>Masked PII</span>
                          </button>

                          {/* Delete Document */}
                          <button
                            onClick={() => handleDelete(doc.id, doc.document_type_label || doc.original_filename)}
                            className="px-2.5 py-1 text-xs font-bold text-red-700 border border-red-300 rounded hover:bg-red-50 flex items-center space-x-1 transition-colors"
                            title="Delete this certificate from Seva Passport"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Extracted Structured Data Fields Grid (Same as OCR Upload view!) */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                        {data.applicant_name && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Name / Cardholder
                            </span>
                            <span className="font-bold text-stone-900">{data.applicant_name}</span>
                          </div>
                        )}

                        {data.aadhaar_number && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Aadhaar Number (Masked)
                            </span>
                            <span className="font-mono font-bold text-stone-900">{data.aadhaar_number}</span>
                          </div>
                        )}

                        {data.pan_number && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              PAN Number (Masked)
                            </span>
                            <span className="font-mono font-bold text-stone-900">{data.pan_number}</span>
                          </div>
                        )}

                        {data.certificate_number && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Certificate / Ack No
                            </span>
                            <span className="font-mono font-bold text-stone-900">{data.certificate_number}</span>
                          </div>
                        )}

                        {data.ration_card_number && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Ration Card No
                            </span>
                            <span className="font-mono font-bold text-stone-900">{data.ration_card_number}</span>
                          </div>
                        )}

                        {data.date_of_birth && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Date of Birth
                            </span>
                            <span className="font-bold text-stone-900">{data.date_of_birth}</span>
                          </div>
                        )}

                        {data.gender && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Gender
                            </span>
                            <span className="font-bold text-stone-900">{data.gender}</span>
                          </div>
                        )}

                        {(data.caste_category || data.caste) && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Category / Caste
                            </span>
                            <span className="font-bold text-stone-900">{data.caste_category || data.caste}</span>
                          </div>
                        )}

                        {data.annual_income && Number(data.annual_income) > 0 && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Annual Income
                            </span>
                            <span className="font-bold text-emerald-800">
                              ₹{Number(data.annual_income).toLocaleString('en-IN')}
                            </span>
                          </div>
                        )}

                        {data.district && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              District
                            </span>
                            <span className="font-bold text-stone-900">{data.district}</span>
                          </div>
                        )}

                        {data.residential_address && (
                          <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded sm:col-span-2">
                            <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                              Residential Address
                            </span>
                            <span className="font-medium text-stone-800 line-clamp-2">{data.residential_address}</span>
                          </div>
                        )}
                      </div>

                      {/* Raw OCR Text Toggle Bar */}
                      {doc.extracted_text && (
                        <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
                          <button
                            onClick={() => setViewRawTextDocId(isExpandedRaw ? null : doc.id)}
                            className="text-stone-600 hover:text-stone-900 font-mono flex items-center space-x-1"
                          >
                            <FileCode className="w-3.5 h-3.5 text-stone-500" />
                            <span>
                              {isExpandedRaw ? 'Hide Raw OCR Text' : 'View Extracted OCR Text Stream'}
                            </span>
                            {isExpandedRaw ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <span className="text-stone-400 font-mono text-[10px]">
                            Length: {doc.extracted_text.length} chars
                          </span>
                        </div>
                      )}

                      {/* Expanded Raw OCR Text View */}
                      {isExpandedRaw && doc.extracted_text && (
                        <div className="mt-2 p-3 bg-stone-900 text-stone-100 rounded text-[11px] font-mono max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-stone-800">
                          {doc.extracted_text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-stone-600">
          <p className="font-semibold text-sm">Unable to load Seva Passport.</p>
          <button
            onClick={loadPassport}
            className="mt-3 px-4 py-2 bg-[#0F1D36] text-white text-xs font-bold rounded shadow-gov-sm"
          >
            Retry Loading
          </button>
        </div>
      )}

      {/* Masked Data Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-stone-900 rounded-lg max-w-lg w-full p-6 shadow-gov-lg space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-bold">
                  Masked Preview (PII Protected)
                </span>
                <h3 className="font-serif font-black text-lg text-[#0F1D36]">
                  {previewDoc.document_type_label || previewDoc.document_type}
                </h3>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-stone-500 hover:text-stone-900 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
              {Object.entries(previewDoc.masked_preview || {}).map(([k, v]) => (
                <div key={k} className="p-2.5 rounded bg-stone-50 border border-stone-200 flex justify-between">
                  <span className="font-bold text-stone-600 capitalize">{k.replace(/_/g, ' ')}:</span>
                  <span className="font-mono text-stone-900 font-semibold">{v}</span>
                </div>
              ))}
            </div>

            <div className="p-3 bg-amber-50 rounded border border-amber-200 text-[11px] text-amber-950">
              Aadhaar and PAN details are redacted according to Digital Personal Data Protection standards.
            </div>

            <div className="text-right pt-2 border-t border-stone-200">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 bg-[#0F1D36] text-white text-xs font-bold rounded shadow-gov-sm"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
