import React, { useState, useEffect } from 'react';
import { Language, Scheme } from '../types';
import {
  getAdminStats,
  listAdminSources,
  uploadOfficialDocument,
  listSchemes
} from '../services/api';
import {
  Settings,
  Upload,
  FileText,
  ShieldCheck,
  Calendar,
  Database,
  Users,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Layers
} from 'lucide-react';

interface AdminDashboardViewProps {
  language: Language;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ language }) => {
  const [stats, setStats] = useState<any>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload Form state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docDept, setDocDept] = useState('');
  const [docScheme, setDocScheme] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docState, setDocState] = useState('Karnataka');
  const [docDate, setDocDate] = useState('2026-11-01');
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [sData, srcData, schData] = await Promise.all([
        getAdminStats(),
        listAdminSources(),
        listSchemes()
      ]);
      setStats(sData);
      setSources(srcData);
      setSchemes(schData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadOfficialDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !docTitle || !docDept || !docUrl) {
      alert("Please fill all mandatory fields and select a file.");
      return;
    }

    setUploading(true);
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('title', docTitle);
    formData.append('department', docDept);
    formData.append('scheme_name', docScheme || docTitle);
    formData.append('state', docState);
    formData.append('source_url', docUrl);
    formData.append('publication_date', docDate);
    formData.append('document_type', 'Official Gazette / Circular');

    try {
      await uploadOfficialDocument(formData);
      setUploadSuccess(true);
      setDocTitle('');
      setDocDept('');
      setDocScheme('');
      setDocUrl('');
      setUploadFile(null);
      loadAdminData();
    } catch (err: any) {
      alert(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="border-b border-stone-800 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded border border-stone-800 bg-stone-100 text-xs font-bold text-stone-800 mb-2">
            <Settings className="w-3.5 h-3.5 text-[#0F1D36]" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#0F1D36]">
            Knowledge Ingestion & Scheme Governance
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Upload official government PDFs for verified RAG indexing, manage scheme rules, and review citation health.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="p-2 border border-stone-800 rounded bg-white hover:bg-stone-100 text-xs font-bold flex items-center space-x-1 shadow-gov-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-stone-500 text-xs">Loading administrative telemetry...</div>
      ) : (
        <div className="space-y-8">
          {/* Statistics Grid */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="border border-stone-900 rounded p-4 bg-white shadow-gov">
                <span className="font-bold text-stone-500 uppercase tracking-wider block text-[10px]">
                  Verified Schemes
                </span>
                <span className="font-serif font-black text-2xl text-[#0F1D36] block mt-1">
                  {stats.schemes_count}
                </span>
                <span className="text-[11px] text-stone-600">Deterministic Rules Active</span>
              </div>

              <div className="border border-stone-900 rounded p-4 bg-white shadow-gov">
                <span className="font-bold text-stone-500 uppercase tracking-wider block text-[10px]">
                  RAG Chunks
                </span>
                <span className="font-serif font-black text-2xl text-emerald-800 block mt-1">
                  {stats.rag_indexed_chunks}
                </span>
                <span className="text-[11px] text-stone-600">Indexed for Retrieval</span>
              </div>

              <div className="border border-stone-900 rounded p-4 bg-white shadow-gov">
                <span className="font-bold text-stone-500 uppercase tracking-wider block text-[10px]">
                  Official Sources
                </span>
                <span className="font-serif font-black text-2xl text-blue-900 block mt-1">
                  {stats.official_sources_count}
                </span>
                <span className="text-[11px] text-stone-600">Verified Gazettes</span>
              </div>

              <div className="border border-stone-900 rounded p-4 bg-white shadow-gov">
                <span className="font-bold text-stone-500 uppercase tracking-wider block text-[10px]">
                  Documents Analyzed
                </span>
                <span className="font-serif font-black text-2xl text-purple-900 block mt-1">
                  {stats.docs_processed}
                </span>
                <span className="text-[11px] text-stone-600">OCR & PII Masked</span>
              </div>
            </div>
          )}

          {/* Upload Official Government Document for RAG Ingestion */}
          <div className="border-2 border-stone-900 rounded-lg bg-white p-6 shadow-gov-lg">
            <div className="border-b border-stone-200 pb-3 mb-4">
              <h3 className="font-serif font-bold text-lg text-[#0F1D36]">
                Upload Official Gazette / Circular for RAG Ingestion
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">
                Uploaded PDFs are parsed using PyMuPDF, indexed into multilingual semantic chunks, and assigned verified citation links.
              </p>
            </div>

            <form onSubmit={handleUploadOfficialDoc} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Document Title / Notification No.:</label>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. Karnataka Post-Matric Fee Reimbursement Circular 2026"
                    className="w-full p-2 border border-stone-300 rounded"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Nodal Government Department:</label>
                  <input
                    type="text"
                    value={docDept}
                    onChange={(e) => setDocDept(e.target.value)}
                    placeholder="e.g. Department of Social Welfare, Govt of Karnataka"
                    className="w-full p-2 border border-stone-300 rounded"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Target Scheme Name:</label>
                  <input
                    type="text"
                    value={docScheme}
                    onChange={(e) => setDocScheme(e.target.value)}
                    placeholder="e.g. SSP Post-Matric Scholarship"
                    className="w-full p-2 border border-stone-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Official Portal URL (Citation Target):</label>
                  <input
                    type="url"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    placeholder="https://ssp.postmatric.karnataka.gov.in"
                    className="w-full p-2 border border-stone-300 rounded"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Jurisdiction / State:</label>
                  <input
                    type="text"
                    value={docState}
                    onChange={(e) => setDocState(e.target.value)}
                    className="w-full p-2 border border-stone-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Publication / Effective Date:</label>
                  <input
                    type="date"
                    value={docDate}
                    onChange={(e) => setDocDate(e.target.value)}
                    className="w-full p-2 border border-stone-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Select Official PDF Document:</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full p-2 border border-stone-300 rounded bg-[#FBF9F5]"
                  required
                />
              </div>

              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded font-semibold flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Document parsed and ingested into RAG Knowledge Base successfully!</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="px-6 py-2.5 bg-[#0F1D36] text-white font-bold rounded border border-stone-900 shadow-gov hover:bg-[#182C4F]"
              >
                {uploading ? 'Parsing and Indexing into RAG...' : 'Ingest & Index Document'}
              </button>
            </form>
          </div>

          {/* List of Indexed Source Documents */}
          <div className="border border-stone-900 rounded-lg bg-white p-6 shadow-gov space-y-3">
            <h3 className="font-serif font-bold text-base text-[#0F1D36] border-b border-stone-200 pb-2">
              Verified Source Records in Knowledge Base ({sources.length})
            </h3>
            {sources.length === 0 ? (
              <p className="text-stone-500 text-xs">No user-uploaded documents yet. Default verified circulars active in RAG.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {sources.map((s) => (
                  <div key={s.id} className="p-3 rounded border border-stone-200 bg-[#FBF9F5] flex justify-between items-center">
                    <div>
                      <div className="font-bold text-stone-900">{s.title}</div>
                      <div className="text-[11px] text-stone-500">{s.department} • {s.state}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-emerald-800 font-bold">{s.chunk_count} chunks indexed</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
