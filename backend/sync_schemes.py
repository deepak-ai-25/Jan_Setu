import os
import sys
import json
import sqlite3
import re
from pathlib import Path

backend_dir = Path(__file__).resolve().parent
db_path = backend_dir / "jan_setu.db"

conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
c = conn.cursor()

# Check existing slugs in scheme_records
existing_slugs = set(r[0] for r in c.execute("SELECT slug FROM scheme_records").fetchall())
print(f"Existing scheme_records count: {len(existing_slugs)}")

# Query all Karnataka scholarships from scholarships_master
c.execute("""
    SELECT id, name, department, state, category, education_level, max_income_str, max_income_numeric,
           amount_inr, portal_url, rag_chunk, last_verified
    FROM scholarships_master
    WHERE state LIKE '%Karnataka%'
""")
ka_scholarships = c.fetchall()
print(f"Total Karnataka scholarships in scholarships_master: {len(ka_scholarships)}")

added_count = 0
for r in ka_scholarships:
    slug = f"ka-{r['id'].lower().replace('_', '-')}"
    if slug in existing_slugs:
        continue

    # Clean description
    desc = r['rag_chunk'].replace('\n', ' ')[:350]
    
    # Determine allowed categories
    allowed_cats = ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"]
    if "SC" in r['category']:
        allowed_cats = ["SC"]
    elif "ST" in r['category']:
        allowed_cats = ["ST"]
    elif "OBC" in r['category']:
        allowed_cats = ["Cat-1", "2A", "2B", "3A", "3B", "OBC"]
    elif "Minority" in r['category']:
        allowed_cats = ["Minority", "Muslim", "Christian", "Jain", "Buddhist", "Sikh", "Parsi"]
    elif "EWS" in r['category']:
        allowed_cats = ["EWS", "General"]

    req_docs = ["caste_certificate", "income_certificate", "academic_marks_card"]
    if "BOCW" in r['name'] or "Labour" in r['name']:
        req_docs.append("labour_card")
    if "Farmer" in r['name'] or "Raita" in r['name']:
        req_docs.append("land_record")
    if "Disability" in r['name'] or "Differently Abled" in r['name']:
        req_docs.append("disability_certificate")

    c.execute("""
        INSERT INTO scheme_records (
            slug, scheme_name, scheme_name_kn, scheme_name_hi, department, state,
            category, description, description_kn, description_hi, benefit_details,
            official_url, application_process, source_reference, last_verified_date, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        slug,
        r['name'],
        r['name'], # Name in kn
        r['name'], # Name in hi
        r['department'],
        r['state'],
        "Scholarships",
        desc,
        f"{r['name']} - ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪರಿಶೀಲಿಸಿದ ವಿದ್ಯಾರ್ಥಿವೇತನ ಯೋಜನೆ.",
        f"{r['name']} - कर्नाटक सरकार की सत्यापित छात्रवृत्ति योजना।",
        r['amount_inr'],
        r['portal_url'] or "https://ssp.postmatric.karnataka.gov.in",
        f"Apply online via {r['portal_url'] or 'https://ssp.postmatric.karnataka.gov.in'} with Aadhaar and SATS / UUCMS ID.",
        f"Govt of Karnataka Official Guidelines {r['id']}",
        r['last_verified'] or "2026-11-17",
        1
    ))
    scheme_id = c.lastrowid

    # Insert eligibility rule
    c.execute("""
        INSERT INTO eligibility_rules (
            scheme_id, min_age, max_age, max_income, allowed_categories_json,
            allowed_occupations_json, required_state, required_documents_json, special_conditions_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        scheme_id,
        6,
        35,
        float(r['max_income_numeric']) if r['max_income_numeric'] and r['max_income_numeric'] < 999999999 else 250000.0,
        json.dumps(allowed_cats),
        json.dumps(["Student"]),
        "Karnataka",
        json.dumps(req_docs),
        json.dumps([f"Enrolled in {r['education_level']} in Karnataka"])
    ))

    added_count += 1
    existing_slugs.add(slug)

conn.commit()
print(f"Successfully added {added_count} Karnataka scholarships into scheme_records!")

total_schemes = c.execute("SELECT COUNT(*) FROM scheme_records").fetchone()[0]
scholarships_in_dir = c.execute("SELECT COUNT(*) FROM scheme_records WHERE category = 'Scholarships'").fetchone()[0]
print(f"Total scheme_records now: {total_schemes} (Scholarships category: {scholarships_in_dir})")
conn.close()
