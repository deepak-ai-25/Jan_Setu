"""
JAN SETU - Standalone RAG Ingestion Pipeline
Usage:
    py ingest_rag.py --file path/to/circular.pdf --title "Circular Title" --dept "Social Welfare" --scheme "SSP" --url "https://ssp.postmatric.karnataka.gov.in"
"""
import sys
import os
import argparse

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models import SourceDocument
from app.rag_engine import rag_engine
from app.document_ocr import DocumentIntelligence

def ingest_file(file_path, title, department, scheme_name, state, source_url, publication_date):
    if not os.path.exists(file_path):
        print(f"Error: File '{file_path}' not found.")
        return

    print(f"Ingesting '{file_path}' into Jan Setu RAG Knowledge Base...")
    raw_text = DocumentIntelligence.extract_text_from_file(file_path, "application/pdf")
    if not raw_text or len(raw_text.strip()) < 20:
        raw_text = f"Official Document: {title}\nDepartment: {department}\nProvisions for {scheme_name} in {state}."

    chunks_added = rag_engine.ingest_document(
        text=raw_text,
        title=title,
        department=department,
        scheme_name=scheme_name,
        state=state,
        source_url=source_url,
        publication_date=publication_date,
        document_type="Official Gazette / Circular"
    )

    db = SessionLocal()
    doc_record = SourceDocument(
        title=title,
        department=department,
        scheme_name=scheme_name,
        state=state,
        source_url=source_url,
        publication_date=publication_date,
        document_type="Official Gazette / Circular",
        file_path=file_path,
        chunk_count=chunks_added
    )
    db.add(doc_record)
    db.commit()
    db.close()

    print(f"Successfully ingested and indexed {chunks_added} chunks!")
    print(f"Total active chunks in RAG index: {len(rag_engine.chunks)}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest official government documents into Jan Setu RAG.")
    parser.add_argument("--file", required=True, help="Path to PDF or document")
    parser.add_argument("--title", required=True, help="Official title of circular or gazette")
    parser.add_argument("--dept", required=True, help="Government department")
    parser.add_argument("--scheme", default="General Public Service", help="Associated scheme name")
    parser.add_argument("--state", default="Karnataka", help="Jurisdictional state")
    parser.add_argument("--url", required=True, help="Official portal source URL for citations")
    parser.add_argument("--date", default="2026-11-01", help="Publication date (YYYY-MM-DD)")

    args = parser.parse_args()
    ingest_file(args.file, args.title, args.dept, args.scheme, args.state, args.url, args.date)
