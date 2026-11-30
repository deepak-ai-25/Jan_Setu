# build_total_dataset.py
# Generates total dataset representations across CSV, JSONL, SQLite DB, and Jan Setu DB integration

import os
import sys
import json
import csv
import re
import sqlite3

from scholarship_data import SCHOLARSHIPS
from state_and_pvt_data import STATE_AND_PVT_SCHOLARSHIPS
from karnataka_scholarships_data import KARNATAKA_ADDITIONAL_SCHOLARSHIPS

ALL_SCHOLARSHIPS = SCHOLARSHIPS + STATE_AND_PVT_SCHOLARSHIPS + KARNATAKA_ADDITIONAL_SCHOLARSHIPS
print(f"Loaded {len(ALL_SCHOLARSHIPS)} total scholarships.")

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
CSV_PATH = os.path.join(BASE_DIR, "India_Scholarship_Database_2026_27.csv")
JSONL_PATH = os.path.join(BASE_DIR, "India_Scholarship_Database_2026_27.jsonl")
DB_PATH = os.path.join(BASE_DIR, "India_Scholarships_2026_27.db")
JAN_SETU_DB_PATH = os.path.join(BASE_DIR, "backend", "jan_setu.db")

def parse_income_numeric(inc_str):
    if not inc_str or "No Income" in inc_str or "No Strict" in inc_str or "Not Applicable" in inc_str:
        return 999999999
    # extract numbers like 2,50,000 or 8,00,000
    cleaned = inc_str.replace(",", "").replace("INR", "").replace("₹", "").strip()
    match = re.search(r'(\d+)', cleaned)
    if match:
        val = int(match.group(1))
        # check if it was in lakhs
        if "Lakh" in inc_str and val < 100:
            return val * 100000
        return val
    return 999999999

def parse_allowance_numeric(amt_str):
    if not amt_str or "Nil" in amt_str or "Not Applicable" in amt_str:
        return 0
    cleaned = amt_str.replace(",", "").replace("INR", "").replace("₹", "").strip()
    matches = re.findall(r'(\d+)', cleaned)
    if matches:
        return max(int(m) for m in matches)
    return 0

# Enrich each scholarship with normalized data fields
ENRICHED_SCHOLARSHIPS = []
for s in ALL_SCHOLARSHIPS:
    item = dict(s)
    
    # 1. Numeric income ceiling
    inc_num = parse_income_numeric(s.get("Maximum Family Annual Income", ""))
    item["Numeric Income Ceiling (INR)"] = inc_num
    
    # 2. Hosteller and Day scholar numeric estimates
    host_num = parse_allowance_numeric(s.get("Hosteller Amount", ""))
    day_num = parse_allowance_numeric(s.get("Day Scholar Amount", ""))
    item["Hosteller Allowance Numeric (INR)"] = host_num
    item["Day Scholar Allowance Numeric (INR)"] = day_num
    
    # 3. Normalized category and level tags
    cats = [c.strip() for c in s.get("Eligible Category", "").split("/")]
    levels = [l.strip() for l in s.get("Education Level (School / Diploma / UG / PG / PhD)", "").split("/")]
    item["Category Tags"] = "; ".join(cats)
    item["Education Level Tags"] = "; ".join(levels)
    
    # 4. RAG text chunk optimized for embedding and semantic retrieval
    rag_chunk = (
        f"Scholarship ID: {s.get('Unique Scholarship ID')}\n"
        f"Name: {s.get('Scholarship Name')}\n"
        f"Administering Authority: {s.get('Official Government Department')} ({s.get('Central / State / UT')}, {s.get('State Name')})\n"
        f"Ownership: {s.get('Government / Private')}\n"
        f"Target Beneficiaries: {s.get('Eligible Category')}, Gender: {s.get('Gender Eligibility')}\n"
        f"Education Level: {s.get('Education Level (School / Diploma / UG / PG / PhD)')}\n"
        f"Eligible Courses: {s.get('Eligible Courses')}\n"
        f"Income Ceiling: {s.get('Maximum Family Annual Income')}\n"
        f"Academic Marks Benchmark: {s.get('Minimum Marks Required')}\n"
        f"Scholarship Amount & Rates: {s.get('Scholarship Amount (INR)')}\n"
        f"Tuition Assistance: {s.get('Tuition Fee Assistance')}\n"
        f"Maintenance Allowance: {s.get('Maintenance Allowance')}\n"
        f"Hosteller Amount: {s.get('Hosteller Amount')}\n"
        f"Day Scholar Amount: {s.get('Day Scholar Amount')}\n"
        f"Additional Benefits: {s.get('Additional Benefits')}\n"
        f"Mandatory Documents: {s.get('Required Documents')}\n"
        f"Application Window: {s.get('Application Start Date')} to {s.get('Application Deadline')}\n"
        f"Official Portal: {s.get('Official Application Website')}\n"
        f"Guidelines PDF: {s.get('Official Guidelines PDF')}\n"
        f"Status for Academic Year 2026-27: {s.get('Current Status (Open / Closed / Upcoming / Not Announced)')}\n"
    )
    item["Jan Setu RAG Text Chunk"] = rag_chunk
    ENRICHED_SCHOLARSHIPS.append(item)

# -------------------------------------------------------------------------
# 1. GENERATE CSV DATASET
# -------------------------------------------------------------------------
fieldnames = list(ENRICHED_SCHOLARSHIPS[0].keys())
print(f"Writing CSV with {len(fieldnames)} columns...")

with open(CSV_PATH, "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(ENRICHED_SCHOLARSHIPS)

print(f"CSV generated at: {CSV_PATH} ({os.path.getsize(CSV_PATH) / 1024:.1f} KB)")

# Also copy to backend/data/official_docs
backend_docs = os.path.join(BASE_DIR, "backend", "data", "official_docs")
os.makedirs(backend_docs, exist_ok=True)
backend_csv = os.path.join(backend_docs, "India_Scholarship_Database_2026_27.csv")
with open(backend_csv, "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(ENRICHED_SCHOLARSHIPS)

# -------------------------------------------------------------------------
# 2. GENERATE JSONL (JSON LINES FOR VECTOR STORES & LLMs)
# -------------------------------------------------------------------------
print("Writing JSONL dataset...")
with open(JSONL_PATH, "w", encoding="utf-8") as f:
    for item in ENRICHED_SCHOLARSHIPS:
        line = {
            "id": item["Unique Scholarship ID"],
            "name": item["Scholarship Name"],
            "category": item["Eligible Category"],
            "gender": item["Gender Eligibility"],
            "level": item["Education Level (School / Diploma / UG / PG / PhD)"],
            "state": item["State Name"],
            "jurisdiction": item["Central / State / UT"],
            "income_limit_numeric": item["Numeric Income Ceiling (INR)"],
            "income_limit_str": item["Maximum Family Annual Income"],
            "amount_summary": item["Scholarship Amount (INR)"],
            "tuition_assistance": item["Tuition Fee Assistance"],
            "maintenance_allowance": item["Maintenance Allowance"],
            "portal_url": item["Official Application Website"],
            "pdf_url": item["Official Guidelines PDF"],
            "rag_text": item["Jan Setu RAG Text Chunk"],
            "raw_attributes": item
        }
        f.write(json.dumps(line, ensure_ascii=False) + "\n")

print(f"JSONL generated at: {JSONL_PATH} ({os.path.getsize(JSONL_PATH) / 1024:.1f} KB)")

backend_jsonl = os.path.join(backend_docs, "India_Scholarship_Database_2026_27.jsonl")
with open(backend_jsonl, "w", encoding="utf-8") as f:
    for item in ENRICHED_SCHOLARSHIPS:
        line = {
            "id": item["Unique Scholarship ID"],
            "name": item["Scholarship Name"],
            "category": item["Eligible Category"],
            "gender": item["Gender Eligibility"],
            "level": item["Education Level (School / Diploma / UG / PG / PhD)"],
            "state": item["State Name"],
            "jurisdiction": item["Central / State / UT"],
            "income_limit_numeric": item["Numeric Income Ceiling (INR)"],
            "income_limit_str": item["Maximum Family Annual Income"],
            "amount_summary": item["Scholarship Amount (INR)"],
            "tuition_assistance": item["Tuition Fee Assistance"],
            "maintenance_allowance": item["Maintenance Allowance"],
            "portal_url": item["Official Application Website"],
            "pdf_url": item["Official Guidelines PDF"],
            "rag_text": item["Jan Setu RAG Text Chunk"],
            "raw_attributes": item
        }
        f.write(json.dumps(line, ensure_ascii=False) + "\n")

# -------------------------------------------------------------------------
# 3. CREATE STANDALONE SQLITE DATABASE
# -------------------------------------------------------------------------
print("Creating standalone SQLite database...")
if os.path.exists(DB_PATH):
    os.remove(DB_PATH)

conn = sqlite3.connect(DB_PATH)
c = conn.cursor()

c.execute("""
CREATE TABLE scholarships (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    ownership TEXT,
    jurisdiction TEXT,
    state TEXT,
    category TEXT,
    gender TEXT,
    education_level TEXT,
    eligible_courses TEXT,
    min_marks TEXT,
    max_income_str TEXT,
    max_income_numeric INTEGER,
    age_criteria TEXT,
    occupation_conditions TEXT,
    amount_inr TEXT,
    amount_type TEXT,
    frequency TEXT,
    tuition_assistance TEXT,
    maintenance_allowance TEXT,
    hosteller_amount TEXT,
    day_scholar_amount TEXT,
    hosteller_numeric INTEGER,
    day_scholar_numeric INTEGER,
    additional_benefits TEXT,
    required_documents TEXT,
    start_date TEXT,
    deadline TEXT,
    renewal_conditions TEXT,
    portal_url TEXT,
    guidelines_pdf TEXT,
    department TEXT,
    source_url TEXT,
    last_verified TEXT,
    academic_year TEXT,
    status TEXT,
    category_tags TEXT,
    education_level_tags TEXT,
    rag_chunk TEXT
);
""")

c.execute("CREATE INDEX idx_scholarships_category ON scholarships(category);")
c.execute("CREATE INDEX idx_scholarships_state ON scholarships(state);")
c.execute("CREATE INDEX idx_scholarships_income ON scholarships(max_income_numeric);")
c.execute("CREATE INDEX idx_scholarships_jurisdiction ON scholarships(jurisdiction);")
c.execute("CREATE INDEX idx_scholarships_gender ON scholarships(gender);")

for item in ENRICHED_SCHOLARSHIPS:
    c.execute("""
    INSERT INTO scholarships VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);
    """, (
        item["Unique Scholarship ID"],
        item["Scholarship Name"],
        item["Government / Private"],
        item["Central / State / UT"],
        item["State Name"],
        item["Eligible Category"],
        item["Gender Eligibility"],
        item["Education Level (School / Diploma / UG / PG / PhD)"],
        item["Eligible Courses"],
        item["Minimum Marks Required"],
        item["Maximum Family Annual Income"],
        item["Numeric Income Ceiling (INR)"],
        item["Minimum and Maximum Age (if applicable)"],
        item["Land or Occupation Conditions (if applicable)"],
        item["Scholarship Amount (INR)"],
        item["Amount Type (Fixed / Variable / Reimbursement)"],
        item["Payment Frequency (Monthly / Annual / One-Time)"],
        item["Tuition Fee Assistance"],
        item["Maintenance Allowance"],
        item["Hosteller Amount"],
        item["Day Scholar Amount"],
        item["Hosteller Allowance Numeric (INR)"],
        item["Day Scholar Allowance Numeric (INR)"],
        item["Additional Benefits"],
        item["Required Documents"],
        item["Application Start Date"],
        item["Application Deadline"],
        item["Renewal Conditions"],
        item["Official Application Website"],
        item["Official Guidelines PDF"],
        item["Official Government Department"],
        item["Official Source URL"],
        item["Last Verified Date"],
        item["Academic Year"],
        item["Current Status (Open / Closed / Upcoming / Not Announced)"],
        item["Category Tags"],
        item["Education Level Tags"],
        item["Jan Setu RAG Text Chunk"]
    ))

conn.commit()
conn.close()
print(f"Standalone SQLite database generated at: {DB_PATH} ({os.path.getsize(DB_PATH) / 1024:.1f} KB)")

# -------------------------------------------------------------------------
# 4. INGEST INTO JAN SETU BACKEND DATABASE (jan_setu.db)
# -------------------------------------------------------------------------
print(f"Injecting into Jan Setu backend database: {JAN_SETU_DB_PATH}...")
if os.path.exists(JAN_SETU_DB_PATH):
    jan_conn = sqlite3.connect(JAN_SETU_DB_PATH)
    jc = jan_conn.cursor()
    
    # Create or replace table scholarships_master
    jc.execute("DROP TABLE IF EXISTS scholarships_master;")
    jc.execute("""
    CREATE TABLE scholarships_master (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        ownership TEXT,
        jurisdiction TEXT,
        state TEXT,
        category TEXT,
        gender TEXT,
        education_level TEXT,
        eligible_courses TEXT,
        min_marks TEXT,
        max_income_str TEXT,
        max_income_numeric INTEGER,
        amount_inr TEXT,
        tuition_assistance TEXT,
        maintenance_allowance TEXT,
        hosteller_amount TEXT,
        day_scholar_amount TEXT,
        required_documents TEXT,
        portal_url TEXT,
        guidelines_pdf TEXT,
        department TEXT,
        last_verified TEXT,
        academic_year TEXT,
        status TEXT,
        rag_chunk TEXT
    );
    """)
    
    jc.execute("CREATE INDEX IF NOT EXISTS idx_m_cat ON scholarships_master(category);")
    jc.execute("CREATE INDEX IF NOT EXISTS idx_m_state ON scholarships_master(state);")
    jc.execute("CREATE INDEX IF NOT EXISTS idx_m_inc ON scholarships_master(max_income_numeric);")
    
    for item in ENRICHED_SCHOLARSHIPS:
        jc.execute("""
        INSERT INTO scholarships_master VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);
        """, (
            item["Unique Scholarship ID"],
            item["Scholarship Name"],
            item["Government / Private"],
            item["Central / State / UT"],
            item["State Name"],
            item["Eligible Category"],
            item["Gender Eligibility"],
            item["Education Level (School / Diploma / UG / PG / PhD)"],
            item["Eligible Courses"],
            item["Minimum Marks Required"],
            item["Maximum Family Annual Income"],
            item["Numeric Income Ceiling (INR)"],
            item["Scholarship Amount (INR)"],
            item["Tuition Fee Assistance"],
            item["Maintenance Allowance"],
            item["Hosteller Amount"],
            item["Day Scholar Amount"],
            item["Required Documents"],
            item["Official Application Website"],
            item["Official Guidelines PDF"],
            item["Official Government Department"],
            item["Last Verified Date"],
            item["Academic Year"],
            item["Current Status (Open / Closed / Upcoming / Not Announced)"],
            item["Jan Setu RAG Text Chunk"]
        ))
    
    jan_conn.commit()
    count = jc.execute("SELECT COUNT(*) FROM scholarships_master;").fetchone()[0]
    jan_conn.close()
    print(f"Successfully ingested {count} scholarship records into jan_setu.db (table: scholarships_master)!")
else:
    print(f"Note: {JAN_SETU_DB_PATH} not found.")

print("\nTOTAL DATASET GENERATION COMPLETED SUCCESSFULLY!")
