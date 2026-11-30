from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, SevaActionCard, SchemeRecord
from app.auth import get_current_user
from app.action_cards import ActionCardService

router = APIRouter(prefix="/api/action-cards", tags=["Jan Setu Seva Action Cards"])

@router.get("")
def list_action_cards(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    List all saved Seva Action Cards for the authenticated citizen.
    """
    cards = db.query(SevaActionCard).filter(
        SevaActionCard.user_id == current_user.id,
        SevaActionCard.is_saved == True
    ).order_by(SevaActionCard.updated_at.desc()).all()

    return [ActionCardService.format_card_out(c) for c in cards]

@router.post("/generate/{scheme_slug_or_id}")
def generate_action_card(
    scheme_slug_or_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Synthesize and store a personalized Seva Action Card for this scheme.
    """
    if scheme_slug_or_id.isdigit():
        scheme = db.query(SchemeRecord).filter(SchemeRecord.id == int(scheme_slug_or_id)).first()
    else:
        scheme = db.query(SchemeRecord).filter(SchemeRecord.slug == scheme_slug_or_id).first()

    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found.")

    card = ActionCardService.generate_card_for_scheme(user=current_user, scheme=scheme, db=db)
    return ActionCardService.format_card_out(card)

@router.get("/{card_id}")
def get_action_card(
    card_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    card = db.query(SevaActionCard).filter(
        SevaActionCard.id == card_id,
        SevaActionCard.user_id == current_user.id
    ).first()

    if not card:
        raise HTTPException(status_code=404, detail="Action card not found or unauthorized.")

    return ActionCardService.format_card_out(card)

@router.delete("/{card_id}")
def delete_action_card(
    card_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    card = db.query(SevaActionCard).filter(
        SevaActionCard.id == card_id,
        SevaActionCard.user_id == current_user.id
    ).first()

    if not card:
        raise HTTPException(status_code=404, detail="Action card not found.")

    db.delete(card)
    db.commit()
    return {"message": "Action card deleted successfully."}
