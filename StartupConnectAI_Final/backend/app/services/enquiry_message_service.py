from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.business_profile import BusinessProfile
from app.models.customer_enquiry import CustomerEnquiry
from app.models.enquiry_message import EnquiryMessage


def get_authorized_enquiry(db: Session, enquiry_id: str, user_id: str):
    statement = (
        select(CustomerEnquiry)
        .join(BusinessProfile, CustomerEnquiry.business_profile_id == BusinessProfile.id)
        .where(
            CustomerEnquiry.id == enquiry_id,
            or_(CustomerEnquiry.customer_id == user_id, BusinessProfile.owner_id == user_id),
        )
    )
    return db.scalar(statement)


def get_enquiry_messages(db: Session, enquiry_id: str, user_id: str):
    if not get_authorized_enquiry(db, enquiry_id, user_id):
        raise ValueError("Enquiry not found or you do not have permission to access it.")
    statement = (
        select(EnquiryMessage)
        .where(EnquiryMessage.enquiry_id == enquiry_id)
        .order_by(EnquiryMessage.created_at.asc())
    )
    return db.scalars(statement).all()


def send_enquiry_message(db: Session, enquiry_id: str, sender_id: str, message: str):
    enquiry = get_authorized_enquiry(db, enquiry_id, sender_id)
    if not enquiry:
        raise ValueError("Enquiry not found or you do not have permission to reply.")
    clean_message = message.strip()
    if not clean_message:
        raise ValueError("Message cannot be empty.")
    new_message = EnquiryMessage(enquiry_id=enquiry_id, sender_id=sender_id, message=clean_message)
    try:
        db.add(new_message)
        business_owner_id = db.scalar(
            select(BusinessProfile.owner_id).where(
                BusinessProfile.id == enquiry.business_profile_id
            )
        )
        if sender_id == business_owner_id and enquiry.status in {"pending", "reviewed"}:
            enquiry.status = "responded"
        db.commit()
        db.refresh(new_message)
        return new_message
    except Exception:
        db.rollback()
        raise
