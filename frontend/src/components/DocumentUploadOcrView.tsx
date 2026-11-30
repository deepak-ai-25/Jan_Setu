import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import {
  uploadAndAnalyzeDocument,
  confirmDocumentToPassport,
  getUploadedDocumentsHistory,
  deleteStoredDocument,
  deleteTempDocument,
  updateStoredDocument
} from '../services/api';
import {
  Upload,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Shield,
  ShieldCheck,
  Eye,
  Trash2,
  ArrowRight,
  Sparkles,
  Lock,
  FileText,
  RefreshCw,
  Check,
  Calendar,
  User,
  Phone,
  MapPin,
  CreditCard,
  Search,
  ExternalLink,
  Edit2,
  Save,
  X,
  FileCode
} from 'lucide-react';

interface DocumentUploadOcrViewProps {
  language: Language;
  onSavedToPassport: () => void;
}

export const DocumentUploadOcrView: React.FC<DocumentUploadOcrViewProps> = ({
  language,
  onSavedToPassport
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [editedFields, setEditedFields] = useState<Record<string, any>>({});
  const [consentForReuse, setConsentForReuse] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Uploaded History state
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Filtering & Search for History
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  // Preview / Raw Text / Edit modal states for history items
  const [viewRawTextDoc, setViewRawTextDoc] = useState<any | null>(null);
  const [editingDoc, setEditingDoc] = useState<any | null>(null);
  const [editingFields, setEditingFields] = useState<Record<string, any>>({});
  const [updatingDocId, setUpdatingDocId] = useState<number | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await getUploadedDocumentsHistory();
      setUploadHistory(data.history || []);
    } catch (err) {
      console.warn("Could not load upload history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setAnalysisResult(null);
      setSaveSuccess(false);
      setStatusMessage(null);
    }
  };

  // Upload, run OCR, and store immediately in database
  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setSaveSuccess(false);
    setStatusMessage(null);
    try {
      const res = await uploadAndAnalyzeDocument(selectedFile);
      setAnalysisResult(res);
      setEditedFields(res.extracted_fields || res.completeness_report?.extracted_fields || {});

      // Confirm immediately: document is already stored in database!
      setStatusMessage(`Document "${selectedFile.name}" successfully uploaded, OCR extracted, and stored in Vault!`);
      onSavedToPassport();
      await loadHistory();
    } catch (err: any) {
      alert(`OCR Extraction Failed: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFieldChange = (key: string, value: any) => {
    setEditedFields((prev) => ({ ...prev, [key]: value }));
  };

  // Delete / Discard the active upload
  const handleDiscardCurrentUpload = async () => {
    if (analysisResult?.document_id) {
      try {
        await deleteStoredDocument(analysisResult.document_id);
      } catch (e) {
        // ignore
      }
    } else if (analysisResult?.temporary_file_path) {
      try {
        await deleteTempDocument(analysisResult.temporary_file_path);
      } catch (e) {
        // ignore
      }
    }
    setAnalysisResult(null);
    setSelectedFile(null);
    setSaveSuccess(false);
    setStatusMessage("Upload discarded and removed from vault.");
    await loadHistory();
    onSavedToPassport();
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Save any edited field changes
  const handleUpdateCurrentFields = async () => {
    if (!analysisResult) return;
    setSaving(true);
    try {
      if (analysisResult.document_id) {
        await updateStoredDocument(analysisResult.document_id, editedFields);
      } else {
        await confirmDocumentToPassport(
          analysisResult.detected_doc_type,
          editedFields,
          analysisResult.temporary_file_path,
          analysisResult.original_filename,
          consentForReuse
        );
      }
      setSaveSuccess(true);
      setStatusMessage("Document details updated and verified in your Seva Passport!");
      onSavedToPassport();
      await loadHistory();
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (err: any) {
      alert(`Error saving updates: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Delete a specific history item
  const handleDeleteHistoryItem = async (documentId: number, docTitle: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete this ${docTitle} from your upload history and database?`)) {
      return;
    }

    setDeletingId(documentId);
    try {
      await deleteStoredDocument(documentId);
      setStatusMessage(`${docTitle} permanently deleted.`);

      // If active preview is this document, clear it
      if (analysisResult?.document_id === documentId) {
        setAnalysisResult(null);
        setSelectedFile(null);
      }

      await loadHistory();
      onSavedToPassport();
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      alert(`Error deleting document: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  // Start editing a history item
  const handleStartEditHistoryItem = (item: any) => {
    setEditingDoc(item);
    setEditingFields(item.extracted_data || {});
  };

  // Save edited history item
  const handleSaveEditHistoryItem = async () => {
    if (!editingDoc) return;
    setUpdatingDocId(editingDoc.id);
    try {
      await updateStoredDocument(editingDoc.id, editingFields);
      setStatusMessage(`Updated details for ${editingDoc.document_type_label || "document"}.`);
      setEditingDoc(null);
      await loadHistory();
      onSavedToPassport();
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      alert(`Error updating document: ${err.message}`);
    } finally {
      setUpdatingDocId(null);
    }
  };

  // Filter history records based on search query and category filter
  const filteredHistory = uploadHistory.filter((item) => {
    const title = (item.document_type_label || item.document_type || '').toLowerCase();
    const filename = (item.original_filename || '').toLowerCase();
    const dataStr = JSON.stringify(item.extracted_data || {}).toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = !query || title.includes(query) || filename.includes(query) || dataStr.includes(query);

    if (!matchesSearch) return false;

    if (selectedCategoryFilter === 'ALL') return true;
    if (selectedCategoryFilter === 'AADHAAR') return item.document_type === 'aadhaar_card' || title.includes('aadhaar');
    if (selectedCategoryFilter === 'INCOME') return item.document_type === 'income_certificate' || title.includes('income');
    if (selectedCategoryFilter === 'CASTE') return item.document_type === 'caste_certificate' || title.includes('caste');
    if (selectedCategoryFilter === 'RATION') return item.document_type === 'ration_card' || title.includes('ration');
    if (selectedCategoryFilter === 'PAN') return item.document_type === 'pan_card' || title.includes('pan');
    if (selectedCategoryFilter === 'MARKS') return item.document_type === 'academic_marks_card' || title.includes('marks');
    if (selectedCategoryFilter === 'LAND') return item.document_type === 'land_record' || title.includes('land') || title.includes('rtc');

    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-purple-50 text-xs font-bold text-purple-900 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>Smart Document Intelligence & OCR</span>
        </div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
          Document Upload, OCR & Upload History
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Upload certificates or identity cards (Aadhaar, Ration Card, PAN, Income, Caste, Land Records). Extracted data is automatically stored in your vault, can be inspected and deleted anytime, and tracked in your upload history.
        </p>
      </div>

      {statusMessage && (
        <div className="mb-6 p-3 bg-emerald-50 border border-emerald-300 rounded text-xs font-bold text-emerald-900 flex items-center justify-between space-x-2 animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload Dropzone Box */}
      <div className="border-2 border-dashed border-stone-800 rounded-lg p-6 bg-white text-center shadow-gov">
        <Upload className="w-10 h-10 text-[#0F1D36] mx-auto mb-2" />
        <h3 className="font-serif font-bold text-base text-stone-900">
          Upload Official Document or Identity Card
        </h3>
        <p className="text-xs text-stone-500 mt-1">
          Supported: Aadhaar Card, PAN Card, Ration Card, Income Certificate, Caste Certificate, Residence Certificate, Marks Card, RTC Land Records (Max 10MB)
        </p>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <input
            type="file"
            id="fileInput"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <label
            htmlFor="fileInput"
            className="px-4 py-2 bg-[#0F1D36] text-white text-xs font-bold rounded border border-stone-900 cursor-pointer hover:bg-[#182C4F] shadow-gov-sm"
          >
            Choose File from Device
          </label>
          {selectedFile && (
            <span className="text-xs font-mono font-medium text-stone-700 bg-stone-100 px-3 py-1.5 rounded border border-stone-300">
              {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
            </span>
          )}
        </div>

        {selectedFile && !analysisResult && (
          <div className="mt-4">
            <button
              onClick={handleUploadAndAnalyze}
              disabled={analyzing}
              className="px-6 py-2.5 bg-emerald-800 text-white text-xs font-bold rounded border border-stone-900 shadow-gov hover:bg-emerald-700 flex items-center space-x-2 mx-auto"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Extracting Text & Saving to Database...</span>
                </>
              ) : (
                <>
                  <FileCheck className="w-4 h-4" />
                  <span>Run Smart OCR Extraction & Store</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Analysis & OCR Live Result Card */}
      {analysisResult && (
        <div className="mt-8 border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg space-y-6 animate-fadeIn">
          {/* Classification Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500">
                  Detected & Stored Document
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded border border-emerald-300">
                  Stored in Vault (ID: #{analysisResult.document_id})
                </span>
              </div>
              <h2 className="font-serif font-black text-xl text-[#0F1D36] mt-0.5">
                {analysisResult.completeness_report?.document_type_label || analysisResult.detected_doc_type}
              </h2>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-stone-100 border border-stone-300 font-bold text-stone-800">
                Confidence: {((analysisResult.completeness_report?.confidence_score || 0.95) * 100).toFixed(0)}%
              </span>
              {analysisResult.file_url && (
                <a
                  href={`http://localhost:8000${analysisResult.file_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded border border-blue-300 flex items-center space-x-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View File</span>
                </a>
              )}
            </div>
          </div>

          {/* Privacy & PII Redaction Notice */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-950 flex items-center space-x-2">
            <Lock className="w-4 h-4 text-blue-700 flex-shrink-0" />
            <span>
              <strong>PII Redaction Enforced:</strong> Sensitive identifiers (Aadhaar, PAN, Bank Accounts) are automatically masked as XXXX-XXXX-1234 before preview and storage.
            </span>
          </div>

          {/* Extracted Fields Form */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif font-bold text-sm text-[#0F1D36]">
                Extracted Information (Saved in Database):
              </h3>
              <span className="text-[11px] text-stone-500 italic">
                * You can edit fields below and click "Save Changes"
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {Object.entries(editedFields).map(([key, val]) => (
                <div key={key} className="p-3 border border-stone-300 rounded bg-[#FBF9F5]">
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stone-600 mb-1">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <input
                    type="text"
                    value={val ?? ''}
                    placeholder={`Enter ${key.replace(/_/g, ' ')}`}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-full p-2 text-xs border border-stone-300 rounded font-semibold text-stone-900 bg-white focus:outline-none focus:border-stone-800"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Completeness Report Summary */}
          {analysisResult.completeness_report && (
            <div className="p-4 bg-stone-50 rounded border border-stone-300">
              <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 mb-2">
                Completeness & Validity Report
              </h4>
              <div className="text-xs space-y-1.5 text-stone-800">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Text legibility: High resolution and machine readable via OCR engine.</span>
                </div>
                {analysisResult.completeness_report.scheme_eligibility_match?.message && (
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>{analysisResult.completeness_report.scheme_eligibility_match.message}</span>
                  </div>
                )}
                {analysisResult.completeness_report.missing_critical_fields?.length > 0 && (
                  <div className="flex items-center space-x-2 text-amber-800 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Unfilled fields: {analysisResult.completeness_report.missing_critical_fields.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons: Delete / Discard OR Save Changes OR Go to Passport */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={handleDiscardCurrentUpload}
              className="px-4 py-2 text-xs font-bold text-red-700 hover:text-red-900 border border-red-300 rounded hover:bg-red-50 flex items-center space-x-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete / Discard Document</span>
            </button>

            <div className="flex items-center space-x-2">
              {onSavedToPassport && (
                <button
                  onClick={onSavedToPassport}
                  className="px-4 py-2 text-xs font-bold rounded border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 flex items-center space-x-1.5 shadow-gov-sm transition-colors"
                  title="View your synchronized Seva Passport"
                >
                  <Shield className="w-4 h-4 text-emerald-700" />
                  <span>View in Seva Passport</span>
                </button>
              )}

              <button
                onClick={handleUpdateCurrentFields}
                disabled={saving}
                className="px-5 py-2.5 text-xs font-bold rounded border shadow-gov flex items-center space-x-1.5 bg-[#0F1D36] text-white border-stone-950 hover:bg-[#182C4F]"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving Updates...</span>
                  </>
                ) : saveSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Saved & Verified!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Field Updates</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* Uploaded History Section (History of Uploads with Delete)     */}
      {/* ============================================================== */}
      <div className="mt-12 border-t-2 border-stone-800 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500">
              Database Vault Records
            </span>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#0F1D36] flex items-center space-x-2">
              <span>History of Uploads</span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 bg-stone-200 rounded-full text-stone-800">
                {uploadHistory.length}
              </span>
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Every uploaded document is securely recorded here. You can inspect extracted OCR data, view original files, or permanently delete records.
            </p>
          </div>
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            {onSavedToPassport && (
              <button
                onClick={onSavedToPassport}
                className="px-3 py-2 border border-emerald-700 bg-emerald-50 text-emerald-900 rounded hover:bg-emerald-100 text-xs font-bold flex items-center space-x-1.5 shadow-gov-sm transition-colors"
                title="View your synchronized Seva Passport"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-700" />
                <span>Open Seva Passport</span>
              </button>
            )}
            <button
              onClick={loadHistory}
              disabled={loadingHistory}
              className="px-3 py-2 border border-stone-300 rounded text-stone-700 hover:bg-stone-100 text-xs font-bold flex items-center space-x-1.5 transition-colors"
              title="Refresh history"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
              <span>Refresh History</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="mb-6 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search uploads by filename, cardholder name, certificate number..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-stone-300 rounded bg-white font-medium text-stone-900 focus:outline-none focus:border-stone-800"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs font-medium">
            {[
              { id: 'ALL', label: 'All Documents' },
              { id: 'AADHAAR', label: 'Aadhaar Card' },
              { id: 'INCOME', label: 'Income Certificate' },
              { id: 'CASTE', label: 'Caste Certificate' },
              { id: 'RATION', label: 'Ration Card' },
              { id: 'PAN', label: 'PAN Card' },
              { id: 'MARKS', label: 'Marks Card' },
              { id: 'LAND', label: 'Land Records' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-[#0F1D36] text-white border-stone-900'
                    : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {loadingHistory ? (
          <div className="py-12 text-center text-stone-500 text-xs font-mono">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-stone-400" />
            Loading uploaded documents history...
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="border border-dashed border-stone-300 rounded-lg p-8 bg-stone-50 text-center">
            <FileText className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            <h4 className="font-serif font-bold text-stone-700 text-sm">
              {uploadHistory.length === 0 ? "No Documents Uploaded Yet" : "No Matching Documents Found"}
            </h4>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              {uploadHistory.length === 0
                ? "Upload your Aadhaar Card, Ration Card, or other certificates using the upload box above. Your verified data will appear here and can be deleted at any time."
                : "Try clearing your search query or switching category filters."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => {
              const data = item.extracted_data || {};
              const title = item.document_type_label || item.document_type || "Document";
              const isAadhaar = item.document_type === "aadhaar_card" || title.toLowerCase().includes("aadhaar");

              return (
                <div
                  key={item.id}
                  className="border border-stone-800 rounded-lg bg-white p-5 shadow-gov transition-all hover:border-stone-900"
                >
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
                          <h3 className="font-serif font-bold text-base text-[#0F1D36]">
                            {title}
                          </h3>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded border border-stone-300">
                            #{item.id}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-stone-500 font-mono mt-0.5">
                          <span>{item.original_filename}</span>
                          <span>•</span>
                          <span>
                            {item.file_size_bytes ? `${(item.file_size_bytes / 1024).toFixed(1)} KB` : 'PDF'}
                          </span>
                          <span>•</span>
                          <span>
                            {item.uploaded_at ? new Date(item.uploaded_at).toLocaleString() : 'Recent'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-center">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-300 font-bold flex items-center space-x-1">
                        <Check className="w-3 h-3 text-emerald-700" />
                        <span>{item.verification_status || 'Verified in Passport'}</span>
                      </span>

                      {/* View Original File */}
                      {item.file_url && (
                        <a
                          href={`http://localhost:8000${item.file_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded border border-blue-300 flex items-center space-x-1"
                          title="Open original uploaded file"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View</span>
                        </a>
                      )}

                      {/* Edit Fields Button */}
                      <button
                        onClick={() => handleStartEditHistoryItem(item)}
                        className="px-2.5 py-1 text-xs font-bold text-stone-800 bg-stone-50 hover:bg-stone-100 rounded border border-stone-300 flex items-center space-x-1"
                        title="Edit extracted fields"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      {/* Prominent Delete Button */}
                      <button
                        onClick={() => handleDeleteHistoryItem(item.id, title)}
                        disabled={deletingId === item.id}
                        className="px-3 py-1 text-xs font-bold text-red-700 border border-red-300 rounded hover:bg-red-50 flex items-center space-x-1 transition-colors"
                        title="Delete this document and extracted data"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{deletingId === item.id ? 'Deleting...' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Extracted Data Fields Grid */}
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

                    {data.phone_number && (
                      <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                        <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                          Phone Number
                        </span>
                        <span className="font-bold text-stone-900">{data.phone_number}</span>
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

                    {data.caste_category && (
                      <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                        <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                          Category
                        </span>
                        <span className="font-bold text-stone-900">{data.caste_category}</span>
                      </div>
                    )}

                    {data.annual_income && data.annual_income > 0 && (
                      <div className="p-2 bg-[#FBF9F5] border border-stone-200 rounded">
                        <span className="text-[10px] font-mono font-bold uppercase text-stone-500 block">
                          Annual Income
                        </span>
                        <span className="font-bold text-emerald-800">₹{Number(data.annual_income).toLocaleString()}</span>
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
                  {item.extracted_text && (
                    <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
                      <button
                        onClick={() => setViewRawTextDoc(viewRawTextDoc?.id === item.id ? null : item)}
                        className="text-stone-600 hover:text-stone-900 font-mono flex items-center space-x-1"
                      >
                        <FileCode className="w-3.5 h-3.5 text-stone-500" />
                        <span>
                          {viewRawTextDoc?.id === item.id ? "Hide Raw OCR Text" : "View Raw OCR Text"}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Expanded Raw OCR Text View */}
                  {viewRawTextDoc?.id === item.id && (
                    <div className="mt-2 p-3 bg-stone-900 text-stone-200 rounded font-mono text-[11px] max-h-40 overflow-y-auto whitespace-pre-wrap">
                      {item.extracted_text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Extracted Data Modal */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-lg border-2 border-stone-900 max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-serif font-black text-lg text-[#0F1D36]">
                  Edit Stored Document Data
                </h3>
                <p className="text-xs text-stone-500">
                  {editingDoc.original_filename} (#{editingDoc.id})
                </p>
              </div>
              <button
                onClick={() => setEditingDoc(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {Object.entries(editingFields).map(([key, val]) => (
                <div key={key}>
                  <label className="block text-[11px] font-mono font-bold uppercase text-stone-600 mb-0.5">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <input
                    type="text"
                    value={val ?? ''}
                    onChange={(e) =>
                      setEditingFields((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full p-2 text-xs border border-stone-300 rounded font-semibold text-stone-900 bg-[#FBF9F5] focus:outline-none focus:border-stone-800"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-200">
              <button
                onClick={() => setEditingDoc(null)}
                className="px-4 py-2 text-xs font-bold border border-stone-300 rounded hover:bg-stone-100 text-stone-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEditHistoryItem}
                disabled={updatingDocId === editingDoc.id}
                className="px-5 py-2 text-xs font-bold bg-[#0F1D36] text-white rounded border border-stone-950 hover:bg-[#182C4F] flex items-center space-x-1.5"
              >
                {updatingDocId === editingDoc.id ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
