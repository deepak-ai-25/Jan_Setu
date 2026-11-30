import uuid
import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, ChatSession, ChatMessage
from app.schemas import ChatQueryRequest, ChatQueryResponse
from app.auth import get_current_user_optional
from app.ai_seva_agent import AISevaAgent

router = APIRouter(prefix="/api/chat", tags=["AI Seva Agent & RAG"])

@router.post("/query", response_model=ChatQueryResponse)
def query_agent(
    req: ChatQueryRequest,
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    session_uuid = req.session_uuid or f"sess-{uuid.uuid4().hex[:10]}"
    
    # Store or retrieve chat session
    chat_session = db.query(ChatSession).filter(ChatSession.session_uuid == session_uuid).first()
    if not chat_session:
        chat_session = ChatSession(
            session_uuid=session_uuid,
            user_id=current_user.id if current_user else None,
            language=req.language or "en",
            title=req.message[:50]
        )
        db.add(chat_session)
        db.commit()
        db.refresh(chat_session)

    # Save user message
    user_msg = ChatMessage(
        session_id=chat_session.id,
        role="user",
        content=req.message,
        language=req.language or "en"
    )
    db.add(user_msg)
    db.commit()

    # Get grounded response
    response_data = AISevaAgent.answer_query(
        query=req.message,
        language=req.language,
        session_uuid=session_uuid,
        mode=req.mode or "standard"
    )

    # Save assistant message with citations
    assistant_msg = ChatMessage(
        session_id=chat_session.id,
        role="assistant",
        content=response_data["reply"],
        language=response_data["language"],
        citations_json=json.dumps(response_data["citations"])
    )
    db.add(assistant_msg)
    db.commit()

    return response_data

@router.get("/history/{session_uuid}")
def get_chat_history(session_uuid: str, db: Session = Depends(get_db)):
    chat_session = db.query(ChatSession).filter(ChatSession.session_uuid == session_uuid).first()
    if not chat_session:
        return {"session_uuid": session_uuid, "messages": []}

    msgs = db.query(ChatMessage).filter(ChatMessage.session_id == chat_session.id).order_by(ChatMessage.created_at.asc()).all()
    out = []
    for m in msgs:
        citations = []
        if m.citations_json:
            try:
                citations = json.loads(m.citations_json)
            except Exception:
                pass
        out.append({
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "language": m.language,
            "citations": citations,
            "created_at": m.created_at.isoformat() if m.created_at else ""
        })

    return {"session_uuid": session_uuid, "messages": out}
