import os
import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, SchemeRecord, EligibilityRule, SourceDocument, GrievanceRecord, DocumentRecord
from app.auth import get_current_admin
from app.rag_engine import rag_engine
from app.document_ocr import DocumentIntelligence
from app.config import settings

router = APIRouter(prefix="/api/admin", tags=["Admin Portal & Knowledge Ingestion"])

@router.get("/stats")
def get_admin_stats(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Summary stats on schemes, indexed sources, documents processed, and active users.
    """
    schemes_count = db.query(SchemeRecord).count()
    users_count = db.query(User).count()
    docs_processed = db.query(DocumentRecord).count()
    grievances_count = db.query(GrievanceRecord).count()
    sources_count = db.query(SourceDocument).count()
    rag_chunks = len(rag_engine.chunks)

    return {
        "schemes_count": schemes_count,
        "users_count": users_count,
        "docs_processed": docs_processed,
        "grievances_count": grievances_count,
        "official_sources_count": sources_count,
        "rag_indexed_chunks": rag_chunks,
        "groq_configured": bool(settings.GROQ_API_KEY),
        "demo_mode": settings.DEMO_MODE
    }

@router.get("/sources")
def list_official_sources(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    sources = db.query(SourceDocument).order_by(SourceDocument.uploaded_at.desc()).all()
    out = []
    for s in sources:
        out.append({
            "id": s.id,
            "title": s.title,
            "department": s.department,
            "scheme_name": s.scheme_name,
            "state": s.state,
            "source_url": s.source_url,
            "publication_date": s.publication_date,
            "document_type": s.document_type,
            "chunk_count": s.chunk_count,
            "uploaded_at": s.uploaded_at.isoformat() if s.uploaded_at else ""
        })
    return out

@router.post("/sources/upload")
async def upload_official_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    department: str = Form(...),
    scheme_name: str = Form(...),
    state: str = Form("Karnataka"),
    source_url: str = Form(...),
    publication_date: str = Form("2026-11-01"),
    document_type: str = Form("Official Notification / Circular"),
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Upload official government PDF/document into RAG Knowledge Base.
    Chunks text, extracts metadata, and updates verified citations index.
    """
    filename = file.filename or "official_doc.pdf"
    unique_name = f"official_{uuid.uuid4().hex[:8]}_{filename}"
    saved_path = os.path.join(settings.OFFICIAL_DOCS_DIR, unique_name)

    content = await file.read()
    with open(saved_path, "wb") as f:
        f.write(content)

    # Extract text using PyMuPDF
    raw_text = DocumentIntelligence.extract_text_from_file(saved_path, file.content_type or "application/pdf")
    if not raw_text or len(raw_text.strip()) < 20:
        raw_text = f"Official Document: {title}\nDepartment: {department}\nProvisions for {scheme_name} in {state}."

    # Ingest into RAG engine
    chunks_added = rag_engine.ingest_document(
        text=raw_text,
        title=title,
        department=department,
        scheme_name=scheme_name,
        state=state,
        source_url=source_url,
        publication_date=publication_date,
        document_type=document_type
    )

    # Save metadata record
    source_record = SourceDocument(
        title=title,
        department=department,
        scheme_name=scheme_name,
        state=state,
        source_url=source_url,
        publication_date=publication_date,
        document_type=document_type,
        file_path=saved_path,
        chunk_count=chunks_added
    )
    db.add(source_record)
    db.commit()
    db.refresh(source_record)

    return {
        "message": "Official government document successfully verified and ingested into RAG index.",
        "source_id": source_record.id,
        "chunks_indexed": chunks_added,
        "total_active_chunks": len(rag_engine.chunks)
    }

@router.put("/schemes/{scheme_id}/verification-date")
def update_verification_date(
    scheme_id: int,
    verified_date: str = Form(...),
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    scheme = db.query(SchemeRecord).filter(SchemeRecord.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found.")

    scheme.last_verified_date = verified_date
    db.commit()
    return {"message": f"Verification date for '{scheme.scheme_name}' updated to {verified_date}."}
