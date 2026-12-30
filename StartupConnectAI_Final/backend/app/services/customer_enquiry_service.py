
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.customer_enquiry import CustomerEnquiry
from app.models.marketplace_listing import MarketplaceListing
from app.models.business_profile import BusinessProfile


def create_enquiry(
    db: Session,
    customer_id: str,
    enquiry_data,
):
    listing = db.scalar(
        select(MarketplaceListing).where(
            MarketplaceListing.id == enquiry_data.listing_id,
            MarketplaceListing.is_active.is_(True),
        )
    )

    if not listing:
        raise ValueError("Listing not found or is no longer active.")

    if listing.business_profile.owner_id == customer_id:
        raise ValueError("You cannot enquire about your own listing.")

    enquiry = CustomerEnquiry(
        listing_id=listing.id,
        customer_id=customer_id,
        business_profile_id=listing.business_profile_id,
        subject=enquiry_data.subject,
        message=enquiry_data.message,
        status="pending",
    )

    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)

    return enquiry


def get_customer_enquiries(
    db: Session,
    customer_id: str,
):
    statement = (
        select(CustomerEnquiry)
        .where(CustomerEnquiry.customer_id == customer_id)
        .order_by(CustomerEnquiry.created_at.desc())
    )

    return db.scalars(statement).all()


def get_business_enquiries(
    db: Session,
    owner_id: str,
):
    statement = (
        select(CustomerEnquiry)
        .join(
            BusinessProfile,
            CustomerEnquiry.business_profile_id == BusinessProfile.id,
        )
        .where(BusinessProfile.owner_id == owner_id)
        .order_by(CustomerEnquiry.created_at.desc())
    )

    return db.scalars(statement).all()


def update_enquiry_status(
    db: Session,
    enquiry_id: str,
    owner_id: str,
    new_status: str,
):
    statement = (
        select(CustomerEnquiry)
        .join(
            BusinessProfile,
            CustomerEnquiry.business_profile_id == BusinessProfile.id,
        )
        .where(
            CustomerEnquiry.id == enquiry_id,
            BusinessProfile.owner_id == owner_id,
        )
    )

    enquiry = db.scalar(statement)

    if not enquiry:
        raise ValueError("Enquiry not found or access denied.")

    enquiry.status = new_status

    db.commit()
    db.refresh(enquiry)

    return enquiry
