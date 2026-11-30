<<<<<<< HEAD
# JAN SETU – AI-Powered Public Service Navigator
> **"One conversation. Every service. Guided completion."**
> **ಜನ ಸೇತು – ಸಾರ್ವಜನಿಕ ವ್ಯವಸ್ಥೆಗಳ ಸರಳೀಕರಣ | जन सेतु – सार्वजनिक प्रणालियों का सरलीकरण**

JAN SETU is a functional, production-minded digital public infrastructure prototype that unifies fragmented government services, complicated application procedures, document requirements, and departmental websites into one seamless, citizen-centric conversational navigator.

---

## 🏛️ Key System Architecture & Core Modules

### 1. AI Seva Agent (Multilingual Grounded RAG)
- **Natural Language Interaction:** Accepts queries in **English, Kannada (ಕನ್ನಡ), and Hindi (हिंदी)** with automatic language detection and script resolution.
- **Strict Grounding Rule:** Formulates responses strictly from indexed official government circulars, gazettes, and citizen charters. If verified information is unavailable, it explicitly refuses to hallucinate and provides official state citizen helpline contacts (1902).
- **Dual AI Engine:** Powered by Groq API (`llama-3.3-70b-versatile`) when configured via environment variables, with a seamless, zero-crash deterministic grounded fallback.
- **Official Citations:** Every answer returns verifiable citations with nodal department names, circular titles, and official government URLs.

### 2. AI Eligibility Engine (Deterministic Python Rules)
- **Zero Hallucination Guarantee:** Eligibility is calculated using an exact, deterministic Python rules engine rather than free-form LLM probabilistic generation.
- **Statutory Rules Verification:**
  - **Karnataka SSP Post-Matric Scholarship:** SC/ST family income ceiling $\le ₹2,50,000$; Category-1 $\le ₹2,50,000$; OBC (2A/2B/3A/3B) $\le ₹1,00,000$; enrolled student.
  - **Sandhya Suraksha Pension Scheme:** Age $\ge 65$ years; combined family income $\le ₹20,000$/year; resident of Karnataka $\ge 6$ years; no other social security pension.
  - **PM Kisan Samman Nidhi:** Cultivable landholding in revenue records (Bhoomi RTC); statutory tax and institutional exclusion filters.
  - **Karnataka Ahara BPL Ration Card:** Annual family income $\le ₹1,20,000$; no non-commercial four-wheeler; landholding $< 3$ hectares.
  - **Nadakacheri Caste & Income Certificates:** Verification of social category and 5-year statutory validity.
- **Comprehensive Assessment Result:** Returns `Potentially Eligible`, `Not Eligible`, or `Insufficient Information`, alongside conditions satisfied, unmet criteria, missing profile fields, and required documents.

### 3. Smart Document Intelligence & OCR
- **Supported Formats:** PDF, JPG, JPEG, PNG.
- **Classification Pipeline:** Automatically classifies uploaded documents into Income Certificate, Caste Certificate, Residence Certificate, Ration Card, Academic Marks Card, or Land Record (RTC/Pahani).
- **Automatic PII Redaction:** Sensitive personal identifiers (12-digit Aadhaar numbers, PAN, bank account numbers) are automatically redacted in extracted previews (e.g., `XXXX-XXXX-1234`).
- **Completeness & Validity Report:** Compares extracted document attributes against the target scheme's statutory requirements.
- **Citizen Confirmation UI:** Allows citizens to verify or correct extracted data before voluntarily saving it into their Seva Passport.

### 4. JAN SETU SEVA PASSPORT
- **Private Digital Assistance Profile:** A voluntary, citizen-controlled repository for assistance—**not an official government ID card**.
- **Consent Governance:** Explicit, revocable consent before any stored certificate is reused for another scheme.
- **Right to Erasure:** Citizens can view masked previews or permanently erase stored documents at any time.
- **Privacy by Design:** Raw Aadhaar numbers and biometrics are never stored.

### 5. JAN SETU SEVA ACTION CARD (Key Differentiating Feature)
- **Structured Completion Roadmap:** Generated after any citizen inquiry or eligibility evaluation.
- **Readiness Metric:** Visual progress indicator (e.g. 65% Ready) reflecting verified parameters and document status.
- **Checklist:** Highlights available documents in Seva Passport vs. missing documents with direct upload triggers.
- **Step-by-Step Instructions:** Actionable guidance (e.g. Nadakacheri RD fetching, NPCI Aadhaar bank seeding, online portal submission).
- **Direct Portal Link:** Official government application URL with verified source citations.

### 6. Grievance Intelligence & Formulator
- **Voice or Text Input:** Citizens describe public service deficiencies (e.g. ration shop quota denial, scholarship processing delay).
- **Automatic Department Routing:** Food & Civil Supplies, Social Welfare, Revenue Department, Panchayati Raj.
- **Formal Legal Complaint Synthesis:** Drafts a structured complaint letter referencing statutory Citizen Charters (Karnataka Sakala Services Act, NFSA 2013).
- **Simulated Tracking Dashboard:** Provides a demonstration tracking reference (`DEMO-GRV-2026-XXXX`) with milestone status events and official state portal submission instructions.

### 7. Multilingual Voice Assistant
- **Microphone Waveform Interface:** Real-time audio interaction.
- **Modular STT:** Web Speech API + Groq Whisper (`whisper-large-v3`) backend endpoint.
- **Indic TTS:** Speech synthesis configured for Kannada (`kn-IN`), Hindi (`hi-IN`), and English (`en-IN`).
- **SMS Simulation View:** High-contrast monospaced view for feature-phone and low-bandwidth simulation.

### 8. Low Connectivity Mode & PWA
- **Progressive Web App:** Installable with `manifest.json` and service worker (`sw.js`).
- **IndexedDB Storage:** Caches scheme directories, saves offline grievance drafts, and queues questions for reconnection.

### 9. Administrator Dashboard
- **Knowledge Ingestion:** Ingest official government PDFs into the RAG index with metadata.
- **Governance:** Update scheme verification dates and view system telemetry.

---

## 🚀 Quick Start (One-Click Launch)

You can launch the entire JAN SETU platform (both Backend & Frontend) using any of the following:

### Option 1: Windows Batch File (Recommended)
Double-click `start.bat` in the project root, or in Command Prompt run:
```cmd
start.bat
```

### Option 2: PowerShell
Right-click `start.ps1` -> **Run with PowerShell**, or in terminal:
```powershell
.\start.ps1
```

### Option 3: Python Launcher (Cross-Platform)
```bash
python start.py
```

### Option 4: NPM
```bash
npm start
```

These launchers will:
1. Start the **FastAPI Backend** on `http://localhost:8000`
2. Start the **React + Vite Frontend** on `http://localhost:5173`
3. Automatically open `http://localhost:5173` in your default browser

---

## 🛠️ Manual Step-by-Step Setup

### Prerequisites
- Python 3.10+ (or Python 3.14 via `py`)
- Node.js 18+ and npm

### 1. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(Optional: Add your `GROQ_API_KEY` for high-throughput LLaMA 3.3 generation. If left blank, the application automatically uses the verified deterministic grounded synthesizer).*

### 2. Run the Backend API
Double-click `run_backend.bat` or run:
```bash
cd backend
py -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The FastAPI backend will start at `http://localhost:8000`.
- API Documentation & Swagger: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 3. Run the Frontend Application
Double-click `run_frontend.bat` or run:
```bash
cd frontend
npm run dev
```
The React frontend will start at `http://localhost:5173`.

---

## 🧪 10 Verification Scenarios & Testing

The verification test suite covers all 10 evaluation scenarios:
```bash
cd backend
py run_tests.py
```

### Verified Test Scenarios:
1. **Kannada-Speaking Citizen (Ration Card):** Asks in Kannada (`ನನಗೆ ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಹೇಗೆ ಪಡೆಯುವುದು?`); detected as `kn`, grounded on Ahara BPL circular, returns official portal citations.
2. **English-Speaking Citizen (Scholarship):** Inquires about income limit for SSP Post-Matric; grounded on Social Welfare circular, returns verified ₹2,50,000 threshold.
3. **Document Upload & OCR:** Uploads income certificate; classified as `income_certificate`, extracts certificate RD number, annual income, Tahsildar authority, and redacts PII.
4. **Missing Document Flagging:** Citizen meets statutory criteria for SSP Scholarship but lacks 1 document (Marks Card); engine flags status as `Potentially Eligible` with `academic_marks_card` in missing list.
5. **Incomplete Profile Handling:** Citizen profile lacks income, category, or age; engine safely returns `Insufficient Information` with a list of missing parameters instead of hallucinating.
6. **RAG Grounding Refusal:** Citizen asks an unverified question ("rocket launch subsidy on Mars"); engine strictly refuses to fabricate and provides state helplines.
7. **Grievance Formulation:** Citizen inputs statement on ration denial; auto-routed to Food & Civil Supplies, drafts formal legal complaint under Sakala Act with tracking reference `DEMO-GRV-2026-XXXX`.
8. **Saved Seva Action Card:** Generates Action Card with readiness percentage, checklist, guided next steps, and official portal URL.
9. **Low Connectivity / PWA:** Verified scheme dataset serialized for offline IndexedDB cache sync.
10. **Tenant Isolation / Access Control:** Verifies that Citizen A cannot inspect, preview, or delete Citizen B's stored Seva Passport documents.

---

## 👥 Instant Test Personas (1-Click Login)
In the sign-in modal, click any test persona for instant evaluation:
- **Kavya M. (Student):** SC Category, Post-Matric SSP Scholarship, Caste Certificate in Seva Passport.
- **Basappa Pujar (Senior Citizen):** Age 68, Sandhya Suraksha Pension Scheme.
- **Deepak Poojari (Farmer):** 2.5 acres agricultural landholding, PM-KISAN, Bhoomi RTC.
- **System Administrator:** Official gazette upload and knowledge base governance.

---

## 📜 Technology Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, idb (IndexedDB), Web Speech API.
- **Backend:** Python FastAPI, SQLAlchemy, SQLite/PostgreSQL, Pydantic v2, PyMuPDF (fitz), Pillow, python-jose.
- **AI/ML:** Groq API (`llama-3.3-70b-versatile`), Multilingual RAG Retriever, Deterministic Rules Engine.
=======
# Jan_Setu
Jan Setu is an AI-powered public service platform designed to connect citizens with government welfare schemes. Through multilingual voice assistance and OCR document verification, it stores credentials in a private Seva Passport. The system evaluates eligibility and generates actionable step-by-step cards.
>>>>>>> 42465f6ad5dd63981e29f61a6eb71001c6770112
